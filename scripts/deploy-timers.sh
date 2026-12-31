#!/usr/bin/env bash
# Release the timer Worker (timers/): the every-minute clock that starts due
# librarian tasks, reading plans and chapter reading on aireadalong.com.
#
#   bash scripts/deploy-timers.sh
#   bash scripts/deploy-timers.sh --dry-run    # check it, change nothing
#
# Separate from deploy.sh because it changes about once a year, and because
# staging must NOT have one: it shares production's data, so a second clock
# would start the same work twice.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../timers"

WRANGLER="${WRANGLER:-$HOME/.local/share/templedb/fhs-deployments/bza/working/frontend/node_modules/.bin/wrangler}"

if [ "${1:-}" = "--dry-run" ]; then exec "$WRANGLER" deploy --dry-run; fi

need() {
  local v; v="$(templedb env secret get "$1" "$2" 2>/dev/null | tail -1)"
  [ -n "$v" ] || { echo "ERROR: could not read $2 from $1" >&2; exit 1; }
  printf '%s' "$v"
}
CLOUDFLARE_API_TOKEN="$(need system_config CLOUDFLARE_API_TOKEN)"; export CLOUDFLARE_API_TOKEN
LIB="$(need bza LIBRARIAN_CRON_SECRET)"
PLANS="$(need bza PLANS_CRON_SECRET)"

# Sent with the code, so it never runs a minute without them.
SECRETS="$(mktemp)"; trap 'rm -f "$SECRETS"' EXIT
LIB="$LIB" PLANS="$PLANS" node -e 'process.stdout.write(JSON.stringify({LIBRARIAN_CRON_SECRET:process.env.LIB,PLANS_CRON_SECRET:process.env.PLANS}))' > "$SECRETS"
"$WRANGLER" deploy --secrets-file "$SECRETS"
