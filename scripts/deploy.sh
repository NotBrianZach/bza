#!/usr/bin/env bash
# Canonical deploy entrypoint for bza.
#
# What it does that raw `templedb deploy project bza` does not:
#   1. Reads head commit sha from templedb vcs log
#   2. Sets BUILD_SHA as a templedb var (inlined into the frontend build by
#      next.config.js and exposed at /api/version so
#      scripts/verify-live-sha.sh can prove the live deployment matches the
#      graph). BUILD_TIME is *unset* — next.config.js computes it at build
#      time, which is both correct and maintenance-free.
#   3. Runs templedb deploy project
#   4. Verifies live sha matches graph (exits non-zero on drift)
#
# This is the path to use. deploy_bza_web.sh is the inner script and now stamps
# BUILD_SHA itself, but only this one verifies the result afterwards.
#
# Usage:
#   bash scripts/deploy.sh staging         # the published commit, on the staging address
#   bash scripts/deploy.sh promote         # production gets exactly what staging runs
#   bash scripts/deploy.sh rollback        # undo the last promote
#   bash scripts/deploy.sh status          # what each address is running
#   bash scripts/deploy.sh [production]    # build and release in one go, no staging
#   bash scripts/deploy.sh production --skip-verify  # skip post-deploy check

set -euo pipefail

TARGET="${1:-production}"
SKIP_VERIFY=false
[ "${2:-}" = "--skip-verify" ] && SKIP_VERIFY=true

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

case "$TARGET" in
  status) exec node "$SCRIPT_DIR/staging.mjs" status ;;
  production|staging|promote|rollback) ;;
  *)
    # templedb ignores the target when it picks the command, so any other word here,
    # "dev" included, used to release to production.
    echo "ERROR: unknown target '$TARGET'. Use staging, promote, rollback, status or production." >&2
    exit 1 ;;
esac

# ── One deploy of this project at a time ────────────────────────────────────
#
# `templedb deploy project` takes no lock. It rsyncs `-a --delete` into
# ~/.local/share/templedb/fhs-deployments/bza/working/frontend and runs the
# build with that as cwd, so a second deploy starting mid-build deletes and
# rewrites the tree under the first one. The first then records
# `Build failed (exit 1)` against sources that are fine: deployment_history
# rows 450, 455 and 459 are each a failure followed inside 40 seconds by a
# success on the same commit, with nothing committed in between.
#
# The second deploy is not a second person. In the two pairs where the caller
# is recorded, one session launched both ~70 seconds apart — a "publish and
# deploy" command and then a deliberate relaunch — because a backgrounded
# deploy this harness kills at a turn boundary looks exactly like one that is
# still building. Refusing here is what tells those two states apart: a live
# deploy holds this lock, so the relaunch says who holds it instead of
# wrecking the build it was worried about.
#
# flock on an fd rather than a pidfile, because the thing that kills deploys
# here is the harness rather than a crash: the kernel drops the lock when this
# process dies, so a killed deploy leaves nothing to clean up and no stale
# lock can block a release. fds survive the `exec` at the end of this script,
# so the verify step is inside the lock too.
#
# This guards this script. The service guards itself as of templedb
# 920D4FC185B2917C — `deploy()` holds its own flock on the working directory and
# refuses a second deploy — so `templedb deploy project bza` run directly no
# longer races, from the next NixOS rebuild onward. deploy_bza_web.sh still
# does: it builds in the canonical checkout rather than the service's work_dir,
# so it collides over the materialize, which neither lock covers.
LOCK_FILE="/tmp/bza-deploy.lock"
exec 9>>"$LOCK_FILE"
if ! flock -n 9; then
  echo "ERROR: a bza deploy is already in flight — refusing to start a second one." >&2
  sed 's/^/       /' "$LOCK_FILE" >&2
  echo "       Wait for it, or watch its log. Deploying over it is what turns a" >&2
  echo "       good build into 'Build failed (exit 1)' in deployment_history." >&2
  exit 1
fi
printf 'holder: pid %s, target %s, started %s\n' \
  "$$" "$TARGET" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > "$LOCK_FILE"

# Staging and promoting share the lock and nothing else below. See staging.mjs.
if [ "$TARGET" != "production" ]; then
  exec node "$SCRIPT_DIR/staging.mjs" "$@"
fi

# Two separate protections, and the second one is the one that was missing.
#
# Drained into a variable first: piping `templedb vcs log` straight into `awk …
# exit` makes awk close the pipe while templedb is still writing, templedb takes
# SIGPIPE, and under `set -o pipefail` that fails this script before it has
# deployed anything.
#
# But draining only moves the early reader one process left — it does not remove
# it. `printf` is now the producer, and once the log exceeds the 64KB a pipe
# buffers, printf blocks, awk exits on the first match, and printf dies of
# SIGPIPE: the same 141, the same abort before `templedb deploy project` runs,
# and still nothing printed. So the awk below must read to EOF and guard with a
# flag rather than `exit`. It costs one pass over a string already in memory.
#
# This had not bitten yet only because the default window is 10 commits — 41KB
# on 2026-11-16, 65% of the buffer at a mean message size of ~2.9KB. Roughly six
# more commits of that size would have crossed it. The identical construct in
# verify-live-sha.sh did cross it, at 578KB once its window widened to 200.
#
# `--all-sessions` is load-bearing. A bare `vcs log` shows published commits plus
# only the CURRENT session's unpublished ones, so any commit made by another
# session is invisible here — and on this project that is the normal case, because
# the autonomous authoring tasks each commit from their own session. On 2026-11-15
# that stamped BUILD_SHA two commits behind the real head.
#
# The failure is silent rather than loud, which is why it needs the comment:
# verify-live-sha.sh reads the head the SAME way, so it compared a stale stamp
# against a stale expectation and printed "OK". Both halves have to use
# --all-sessions or neither catches anything.
LOG=$(templedb vcs log bza --all-sessions || true)
SHA=$(printf '%s\n' "$LOG" | awk '/^commit / && !seen {print $2; seen = 1}')
if [ -z "$SHA" ]; then
  echo "ERROR: could not read head commit sha from templedb" >&2
  exit 1
fi

# ── Billing gate ─────────────────────────────────────────────────────────────
#
# Refuses to ship a build in which anything bills a user a number a human typed.
# tests/billing-no-estimates.mjs states the rule; this is what makes it bite.
#
# WHY IN THE DEPLOY PATH AND NOT ONLY IN A SUITE. `api_usage.charged_cost` is a
# GENERATED column over `base_cost`, so a hardcoded cost at a call site is money
# on a real invoice, and it fails silently in both directions — a stale rate
# produces a plausible bill with no error and no drift anybody notices. Nothing
# else in this repo runs the suites automatically, so a check that is not here is
# a check that runs when somebody remembers.
#
# FIRST, before BUILD_SHA is stamped. A failed gate must leave no trace: the
# stamp is a mutation of templedb state, and setting it for a build that is then
# refused leaves the var naming a deploy that never happened — which is exactly
# the stale-stamp confusion verify-live-sha.sh exists to resolve.
#
# Node only, no node_modules, no network — the check reads source text. So it
# cannot be the reason a deploy fails for an unrelated reason, which is the
# usual objection to putting a test in a deploy path.
echo "→ Billing gate: no hardcoded cost estimates"
if ! node "$(dirname "$0")/../frontend/tests/billing-no-estimates.mjs"; then
  echo "ERROR: refusing to deploy — see the failures above." >&2
  echo "       A cost that reaches api_usage.base_cost must come from the" >&2
  echo "       provider, the vendor price list, or an operator-set unit price." >&2
  echo "       See frontend/lib/apiCost.ts." >&2
  exit 1
fi

# BUILD_SHA has to be a var on this path: `templedb deploy project` builds in its
# own working dir with env injected from the DB, so exporting it in this shell
# would not reach the build. deploy_bza_web.sh takes the other route and exports it
# directly; both end up stamping the same value.
echo "→ Setting BUILD_SHA=$SHA"
templedb var set bza BUILD_SHA "$SHA" >/dev/null

# BUILD_TIME is not stamped, here or anywhere. next.config.js computes it with
# `new Date().toISOString()` at build time and no longer consults the environment,
# so there is nothing to set and nothing that could go stale. It used to be stamped
# here, which was accurate for this path and poison for the other: the var
# persisted and outranked the fallback, so any deploy not coming through this
# script served the previous deploy's builtAt.

echo "→ Deploying bza to $TARGET"
echo "Going straight to production. Staging was skipped; to try a build first: bash scripts/deploy.sh staging"
templedb deploy project bza --target "$TARGET"

if [ "$SKIP_VERIFY" = true ]; then
  echo "→ Skipping post-deploy verify (target=$TARGET, skip=$SKIP_VERIFY)"
  exit 0
fi

# ── Edge functions: are the repo and production still the same? ─────────────
#
# Non-fatal on purpose, and it has to come BEFORE the exec below, which replaces
# this process and would never return.
#
# Why non-fatal: edge functions and the Worker bundle are independent artifacts.
# A divergent function does not make the frontend build wrong, so failing a
# frontend release on it couples two things that are not coupled. What it must
# not do is stay quiet -- the failure mode here was never that drift was
# unfixable, it was that nobody knew. supabase/functions/ held one file while 25
# were deployed, including stripe-webhook, and generate-picturebook ran an auth
# helper without the blacklist check for months.
#
# The token comes from system_config, which is where deploy credentials live
# (deploy_bza_web.sh sources that project for the same reason). Deliberately NOT
# added to bza's own secrets: the Worker secret push iterates bza's export and
# would ship a Supabase management token -- which can deploy functions and read
# project config -- into the frontend Worker's runtime environment.
#
# ~10s for all 25 functions.
echo "→ Checking edge functions match the repo"
if [ -f "$SCRIPT_DIR/edge-functions.mjs" ]; then
  EF_TOKEN="${SUPABASE_ACCESS_TOKEN:-$(templedb env secret get system_config SUPABASE_ACCESS_TOKEN 2>/dev/null || true)}"
  if [ -z "$EF_TOKEN" ]; then
    echo "   ⚠ SUPABASE_ACCESS_TOKEN unavailable — edge functions NOT checked" >&2
  elif SUPABASE_ACCESS_TOKEN="$EF_TOKEN" \
       SUPABASE_URL="${SUPABASE_URL:-$(templedb env secret get bza SUPABASE_URL 2>/dev/null || true)}" \
       node "$SCRIPT_DIR/edge-functions.mjs" check; then
    echo "   ✓ edge functions match the repo"
  else
    echo "   ⚠ edge functions DIFFER from the repo — production is running code this" >&2
    echo "     repo does not contain, or the repo has changes never deployed." >&2
    echo "     Inspect:  node scripts/edge-functions.mjs check" >&2
    echo "     Recover:  node scripts/edge-functions.mjs pull" >&2
    echo "     Ship:     node scripts/edge-functions.mjs deploy <slug>" >&2
  fi
else
  echo "   ⚠ scripts/edge-functions.mjs not found — edge functions NOT checked" >&2
fi

echo "→ Verifying the live sha is what this deploy built ($SHA)"
# Was `templedb reconcile deployment bza --url …`, which is not a subcommand —
# reconcile only has machine/history/schedule, so every production deploy ended in
# a red "Unknown command: deployment" *after* succeeding. verify-live-sha.sh is the
# thing that actually performs this check.
#
# $SHA, not graph head. This deploy stamped $SHA into the build and that is the
# only thing it can be held to; head moves while `next build` runs, and on
# 2026-11-24 it did — one commit landed mid-build and turned a correct deploy
# into a red MISMATCH. Whether production is BEHIND head is a real question
# and it belongs to the hourly verify timer, which calls this script with no
# argument and still compares against head.
exec bash "$SCRIPT_DIR/verify-live-sha.sh" https://aireadalong.com/api/version "$SHA"
