#!/usr/bin/env bash
# BY HAND ONLY since 2026-12-30: the every-minute clock is the Worker in timers/
# (released with scripts/deploy-timers.sh). Do not put this on a timer as well.
#
# plans-cron.sh — build every reading plan that is waiting.
#
# Calls POST /api/plans/cron, which claims each `building` row and runs it
# through the atlas, the query writer, the search and the relevance gate, then
# writes the items in one batch.
#
# ── Why this timer is not optional, unlike the other two ──────────────────
#
# librarian-cron.sh and suggest-cron.sh schedule work that a user asked to
# happen LATER. This one is the only way the work happens AT ALL.
#
# A plan takes minutes — s.jina.ai was measured at 23.5s for a first query and
# 9.9s after, several queries, plus two model calls — and the Worker cannot hold
# that. Measured, twice: an un-awaited `buildPlan` never ran (zero `plan-%` rows
# in api_usage), and `ctx.waitUntil` ran it for one ~25s cycle of four and then
# killed it. The only request on this platform that can hold a multi-minute job
# is one something is WAITING ON, which is this curl. If this timer is not
# installed, POST /api/plans writes a row that nothing will ever pick up and
# every plan reads "queued" forever.
#
# ── How often to run it ───────────────────────────────────────────────────
#
# EVERY MINUTE, same as the librarian. The route selects on a partial index over
# `status = 'building'` and returns `{"ran":0}` when nothing is waiting, so the
# common case is one index probe. Less often does not reduce work; it just makes
# a reader wait longer watching a spinner, which is the one cost this feature
# cannot absorb — the queue wait is already the slowest part of asking for a
# plan.
#
# An overlapping tick is safe: the route CLAIMS each row with a conditional
# UPDATE before building, so the second tick's predicate fails and it finds
# nothing. That matters more here than for the librarian, because a double-build
# is a doubled bill rather than a duplicate note.
#
# --max-time has to exceed MAX_PER_TICK whole builds. 300s against two builds of
# about a minute each; cutting the connection early is not a cancellation, it
# just abandons a claimed row until its ten-minute lease expires.
#
# Usage:
#   bash scripts/plans-cron.sh
#   BZA_URL=http://localhost:3000 bash scripts/plans-cron.sh
#

set -euo pipefail

URL="${BZA_URL:-https://aireadalong.com}"
TEMPLEDB="${TEMPLEDB:-$HOME/.nix-profile/bin/templedb}"

# Deliberately NOT exporting SOPS_AGE_KEY_FILE — the sops default identity
# reads every secret, and forcing ~/.age/key.txt fails on the newer ones.
unset SOPS_AGE_KEY_FILE || true

# `tail -1`, never a pipeline that exits early: piping templedb into something
# that closes the pipe gives it SIGPIPE and fails the script under pipefail.
SECRET="$(printf 'y\n' | "$TEMPLEDB" env var get bza PLANS_CRON_SECRET 2>/dev/null | tail -1)"
if [ -z "$SECRET" ]; then
  echo "could not read PLANS_CRON_SECRET from TempleDB — refusing to call the endpoint" >&2
  exit 1
fi

# ── Chapters queued for "Analyze the rest of this book" ───────────────────
#
# Here rather than on a timer of its own because the reason is the same and the
# timer is already installed. Three side by side, one chapter a request, and no
# new one after 45s so the next tick, and its plans, are not held up for long. A
# chapter that is cut off is picked up again and pays only for what is missing.
# Its failures are printed and never stop the plans below.
read_chapters() {
  local until=$((SECONDS + 45)) out
  while [ "$SECONDS" -lt "$until" ]; do
    out="$(curl -sS -X POST "$URL/api/knowledge/cron" -H "x-plans-cron: $SECRET" --max-time 280 -w ' %{http_code}' 2>&1)" || true
    case "$out" in
      *'"ran":0'*' 200') return 0 ;;
      *' 200') echo "$(date -Is) chapter $out" ;;
      *) echo "chapter failed: $out" >&2; return 0 ;;
    esac
  done
}
for _ in 1 2 3; do read_chapters & done
trap wait EXIT

RESPONSE="$(curl -sS -X POST "$URL/api/plans/cron" \
  -H "x-plans-cron: $SECRET" \
  -H 'Content-Type: application/json' \
  --max-time 300 \
  -w '\n%{http_code}')"

CODE="$(printf '%s' "$RESPONSE" | tail -1)"
BODY="$(printf '%s' "$RESPONSE" | sed '$d')"

if [ "$CODE" != "200" ]; then
  echo "plans cron failed: HTTP $CODE $BODY" >&2
  exit 1
fi

# Quiet when nothing was waiting, which is almost every minute. A timer that
# logs a line every tick buries the one that matters.
case "$BODY" in
  *'"ran":0'*) exit 0 ;;
  *) echo "$(date -Is) $BODY" ;;
esac
