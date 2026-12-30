#!/usr/bin/env bash
# Deploy bza. A short name for the TempleDB commands that do it:
#
#   bash scripts/deploy.sh staging         # the published commit, on the staging address
#   bash scripts/deploy.sh promote         # production gets exactly what staging runs
#   bash scripts/deploy.sh rollback        # production gets what it had before
#   bash scripts/deploy.sh status          # which address has which build
#   bash scripts/deploy.sh [production]    # build and release in one go, no staging
#
# Further arguments are passed on, e.g. `rollback --yes`, `promote --force`,
# `staging --dry-run`. What is built, checked and refused is configured in
# `templedb deploy project-config bza` and explained in TempleDB's
# docs/RELEASE_SPEC.md. The billing gate and the game bundle check are its
# pre_deploy_test, so they run whichever way a build is started.
#
# deploy_bza_web.sh is the older script, for edge functions and migrations.
set -euo pipefail

TARGET="${1:-production}"
[ $# -gt 0 ] && shift
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

case "$TARGET" in
  status)   exec templedb deploy releases bza "$@" ;;
  rollback) exec templedb deploy rollback bza "$@" ;;
  staging)  exec templedb deploy project bza --target staging "$@" ;;
  promote)  templedb deploy promote bza "$@" ;;
  production) templedb deploy project bza --target production "$@" ;;
  *)
    echo "ERROR: unknown target '$TARGET'. Use staging, promote, rollback, status or production." >&2
    exit 1 ;;
esac

# ── Edge functions: are the repo and production still the same? ─────────────
#
# Only a warning. They are released separately, so a function that differs does
# not make this release wrong, but nobody knew for months that 24 of the 25
# deployed functions were missing from the repo.
#
# The token comes from system_config and must not be added to bza's own secrets:
# those are sent to the Worker, and this one can deploy functions.
echo "→ Checking edge functions match the repo"
EF_TOKEN="${SUPABASE_ACCESS_TOKEN:-$(templedb env secret get system_config SUPABASE_ACCESS_TOKEN 2>/dev/null || true)}"
if [ -z "$EF_TOKEN" ]; then
  echo "   ⚠ SUPABASE_ACCESS_TOKEN unavailable — edge functions NOT checked" >&2
elif SUPABASE_ACCESS_TOKEN="$EF_TOKEN" \
     SUPABASE_URL="${SUPABASE_URL:-$(templedb env secret get bza SUPABASE_URL 2>/dev/null || true)}" \
     node "$SCRIPT_DIR/edge-functions.mjs" check; then
  echo "   ✓ edge functions match the repo"
else
  echo "   ⚠ edge functions DIFFER from the repo." >&2
  echo "     Inspect:  node scripts/edge-functions.mjs check" >&2
  echo "     Recover:  node scripts/edge-functions.mjs pull" >&2
  echo "     Ship:     node scripts/edge-functions.mjs deploy <slug>" >&2
fi
