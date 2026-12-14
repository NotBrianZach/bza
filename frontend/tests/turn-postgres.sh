#!/usr/bin/env bash
set -euo pipefail
cluster=$(mktemp -d)
initdb -D "$cluster" -A trust > /dev/null
pg_ctl -D "$cluster" -l "$cluster/log" -o "-k '' -p 55432 -h 127.0.0.1" start
cleanup_cluster() {
  pg_ctl -D "$cluster" stop
  rm -rf -- "$cluster"
}
trap cleanup_cluster EXIT
node tests/turn-postgres.cjs
