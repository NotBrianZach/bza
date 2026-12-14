# BZA engineering handoff

Based on 587f086 (TempleDB head 2262). The work was developed against the Git materialization. Import the reviewed changes through the authoritative TempleDB workflow before the next materialization. No live migration or deploy is part of this change.

## Scope

| Work | Entry point | How to check it |
|---|---|---|
| 1. Turn pipeline | frontend/app/api/correlate/turn/route.ts | Follow prepare, interpret, resolve and commit. The interpreter adapter owns provider calls. |
| 2. Concurrent writes | supabase/setup/85_commit_listen_turn.sql and 86_usage_ref.sql | Run the disposable database tests below |
| 3. Tests | frontend/package.json | npm test includes the real endpoint with mocked boundaries, 80 generated histories and the billing guard |
| 4. Homepage | frontend/app/page.tsx | [Mobile before](screens/before390.png) · [after](screens/after390.png) · [Desktop before](screens/before1366.png) · [after](screens/after1366.png) |
| 5. Connection recovery | frontend/lab/recovery.ts | Compare top-k, reciprocal recovery and calibration on matched candidate sets |
| 6. Compression | frontend/lab/compression.ts | Compare literal and prior-informed recovery |
| 7. Representations | frontend/lab/transfer.ts | Examine nodes and directed edges |
| 8. Transfer | frontend/lab/practice.mjs | Try a 20-question session, with answers withheld until the end |
| 9. Reader integration | frontend/app/notebook/page.tsx | Select a passage mentioning the quadratic formula, confirm a concept, play, then return for practice |
| 10. Durable note | frontend/lib/notebook.ts | Save, reload and export a reflection and one exchange |
| 11. Product critique | [Product review](BZA_PRODUCT_REVIEW.md) | Proposed falsification study |
| 12. Competing models | [Experiments](LEARNING_EXPERIMENTS.md) | Compare graph, quantization and posterior predictions |

## Running checks

Use frontend as the working directory. On NixOS, enter a shell with Node 24 and PostgreSQL (for example `nix shell nixpkgs#nodejs_24 nixpkgs#postgresql nixpkgs#chromium`). The lab uses native TypeScript stripping. Node 20 cannot run that command directly.

```sh
npm ci --ignore-scripts
npm test
npm run lint
npm run test:lab
node lab/practice.mjs
```

The browser and database checks have optional dependencies. Install them outside the repository to keep generated files out of the TypeScript project.

```sh
tools_dir=$(mktemp -d)
npm install --prefix "$tools_dir" pg playwright
export NODE_PATH="$tools_dir/node_modules"
export CHROME_BIN=$(command -v chromium)
npm run test:postgres
```

The database test creates a disposable trust-authenticated cluster on loopback port 55432. Use an isolated development machine as an unprivileged user. It loads the relevant baseline table definitions plus selected migrations. It exercises real PostgreSQL locking, duplicate submissions, stale writes, rejected moves, a simulated session update failure, reference uniqueness, ownership and limits. This fixture does not validate a hosted PostgREST configuration.

Run a clean development server with dummy local settings. The notebook test expects precisely the local Supabase URL below. In another shell with the same NODE_PATH and CHROME_BIN, run `npm run test:notebook`. The browser uses a new profile and mocks authentication, game storage and catalogue lookups. The test checks the practice destination without scoring a learner. It never submits a paid move.

```sh
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 \
NEXT_PUBLIC_SUPABASE_ANON_KEY=test SUPABASE_SERVICE_ROLE_KEY=local npm run dev
```

## Database rollout

Test against staging first. Migration 85 must precede the new handlers. Keep old functions and tables intact when rolling application code back. Verify service_role has table access and the RPC is visible in the bza_public PostgREST schema. The receipt table has RLS and no browser grants. Only service_role can invoke the new function through the application.

Before 86 check for duplicate refs. Review any returned rows with the billing owner. The migration fails on duplicates and never deletes historical charges. Index creation can block writers, so schedule appropriately for the size of the table.

```sql
select user_id, request_metadata->>'ref' as ref, count(*)
from bza_public.api_usage
where request_metadata->>'ref' is not null
group by 1,2 having count(*) > 1;
```

A turn's logical identity is the session and client UUID. The digest covers route and serialized JSON, so a retry must preserve key order. The board retains the key across transport failures in the current mount. Identical requests after a completed submission are new moves. Other clients can supply Idempotency-Key. Omitting it gives atomic writes without cross-request deduplication.

The probe recovers completed moves before model work. The second check runs under a row lock. Simultaneous requests can still spend two model calls, and two genuine provider invocations should be measured separately. The receipt prevents duplicate game commits. Migration 86 protects only usage rows with the same explicit billing reference. A replay returns the original turn and response metadata with the current session. The turn limit counts recorded rejections, consistent with history length. Legacy sessions above the existing 400-row window require a complete history reader. Conflicts return 409. Close, rename and settings writes remain separate operations.

## Cache recovery

Run `node scripts/audit-turns.cjs < snapshot.json` on a complete export with keys session and turns, ordered by turn_index. It proposes a patch without database access. Verify the export includes every row. Compare the proposed world to the latest legal nonstation branch. A missing legacy delta requires manual review. The cache cannot recreate information never recorded. Apply a reviewed patch in a transaction after locking the session, checking the expected updated_at and recounting the turns. Abort if either changed. Run the audit again after the repair. Do not use a partial or paginated export.
