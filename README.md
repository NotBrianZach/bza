# bza — AI Read Along

An AI reading companion. You put a text in — a book, a paper, a PDF, an
article, a YouTube transcript — and it becomes something you can read *with*
help: a reader with chat that can see the page, problem sets, flashcards,
narration, translation, and a map of the ideas in it. Live at
[aireadalong.com](https://aireadalong.com).

It grew two more things that are not reading and are not add-ons:
**connection games**, where a player offers a song and a partner answers it
with a painting, and a **mathematics atlas** that is practised, walked as a
world map, and drawn as a graph of what rests on what.

## What is actually here

Three bands, which is also how the home page is organised:

| | what it is | where it lives |
|---|---|---|
| **Read** | the library, the reader, uploads, feeds, the suggested digest | `frontend/app/page.tsx`, `frontend/components/reader/`, `frontend/app/suggest/` |
| **Play** | connection games — a song answered with a painting, a painting with a passage | `frontend/app/play/`, `frontend/components/connection/` |
| **Learn** | engine-checked maths practice, the concept atlas, RPG mode, the Socratic tutor | `frontend/app/learn/`, `frontend/lib/concepts/` |

And one thing that sits across all three: **the librarian**, a chat that can
see your books, the concepts drawn out of them, your feed and your practice
state — and that can now go and *find* something you do not have and offer to
put it on the shelf.

## Layout

```
frontend/              Next.js 14 (app router), deployed to Cloudflare Workers via OpenNext
  app/                 pages and ~70 API routes
  components/          the reader, the drawers, the connection board, the maps
  lib/                 the engines — concepts/, suggest/, connection helpers, librarian/, plans/
  tests/               node test suites; `npm test` runs them
supabase/
  functions/           Deno edge functions (the per-book AI work: characters, quizzes, images)
  setup/               schema, as numbered SQL files
  migrations/          incremental changes
scripts/               deploy, migrate, the cron drivers, live-SHA verification
extension/             the capture extension (parked; the page explaining it still routes)
docs/                  design documents — read these before changing an engine
```

`docs/` is not an archive. `CONNECTION_GAMES.md`, `RPG_AND_THE_GRAPH.md`,
`COMPRESSION_SCORE.md` and `TRIAD_IA.md` each state the decisions a change to
that subsystem has to honour, and `BACKLOG.md` is the live work queue.

## Running it

```bash
cd frontend
cp .env.local.example .env.local    # then fill in the Supabase keys
npm install
npm run dev                         # http://localhost:3000
```

`npm run build` fails without the Supabase environment variables — the build
renders pages that read them, so an empty `.env.local` surfaces as a build
error rather than a runtime one.

Two things a local server genuinely cannot show you:

- **Anything that depends on the egress IP.** Several upstreams rate-limit
  Cloudflare's datacenter addresses and serve your home connection perfectly,
  so an import that works locally can fail in production and vice versa.
- **Whether a change is deployed.** Local is always "deployed".

## Tests

```bash
cd frontend
npm test              # types, content types, connection, concepts, atlas,
                      # journeys, schema, discharge, suggest, librarian
npm run type-check     # tsc --noEmit on its own
npm run lint          # a lint ERROR fails the deploy; the type gate will not catch it
```

The suites are plain Node scripts, not a framework. Several of them compile a
*slice* of a module and exercise it directly, so a module whose logic is worth
asserting but whose imports reach the network can still be tested — see
`tests/librarian-logic.mjs` for the pattern and the markers it depends on.

Green suites are not a deploy. A type error and a lint error have each broken a
production deploy with every suite passing.

## Deploying

```bash
templedb publish run bza               # staging builds what is published
bash scripts/deploy.sh staging         # https://staging-aireadalong.poinkcompany.workers.dev
bash scripts/deploy.sh promote         # production gets exactly what staging runs, in seconds
bash scripts/deploy.sh rollback        # production gets what it had before
bash scripts/deploy.sh status          # what each address is running
bash scripts/deploy.sh production      # build and release in one go, without staging
```

These are `templedb deploy project`, `promote`, `rollback` and `releases`; TempleDB's
`docs/RELEASE_SPEC.md` explains them.

**Staging uses the real database, accounts and payments.** It is an unreleased
version of the production Worker at another address, not a separate system. So a
migration has to leave the released code working, and what you delete there is gone.
The scheduled jobs and incoming mail and payment hooks only ever call production.

Tabs that are open during a release find out within about ten minutes and offer the
reader an update. They never reload by themselves over a page that works.

The older script, which also deploys edge functions, migrations and secrets:

```bash
./deploy_bza_web.sh --target production            # frontend, functions, migrations, secrets
./deploy_bza_web.sh --target production --only-frontend
./deploy_bza_web.sh --dry-run
```

**`/api/version` is the only honest check that a deploy landed.** It returns
the build's TempleDB commit id and build time, both inlined at build time:

```bash
curl -s https://aireadalong.com/api/version
```

A deployed response of `sha: "unknown"` is a fault, not an unset variable —
`scripts/verify-live-sha.sh` treats it as a mismatch.

## Conventions worth knowing before you change anything

- **The application schema is `bza_public`, not `public`.** A Supabase client
  built without the schema header reads an empty `public` and returns no rows
  and no error. Use the helpers in `lib/supabaseSchema.ts` (`serverData` on the
  server) rather than constructing a client by hand.
- **There is no `pg_cron`.** Scheduled work is started every minute by the Worker
  in `timers/`, released on its own with `scripts/deploy-timers.sh`, calling
  the cron routes. `scripts/*-cron.sh` call the same routes by hand.
- **A Worker cannot hold work that outlives its response.** A bare un-awaited
  promise never runs at all and `ctx.waitUntil` buys about 25 seconds. Anything
  longer is a claimed, leased task row driven by a cron tick — see
  `supabase/setup/80_librarian_tasks.sql` for the shape.
- **Model ids are pinned in `lib/models.ts`,** and the pin is per feature. Cost
  is recorded per call through `lib/apiCost.ts`; a route that reaches a paid
  provider and books nothing is a bug, not a saving.
- **Nothing fabricates.** The suggested feed withholds a weak bridge rather
  than dressing it up, the maths verifier rules "inconclusive" rather than
  "wrong", and the librarian is told in writing what it cannot see. A chat or
  summary layer that improvises over the top undoes all of it in the one layer
  users actually read, so the refusals are tested, not just intended.

## How this repository is managed

Source of truth is [TempleDB](https://github.com/NotBrianZach/templedb), which
tracks the project and materialises it to git — the commits here read
`TempleDB materialize (N files)` for that reason. Git is authoritative for the
source itself; TempleDB records what it observed, plus the design reports,
deploy history and the entity graph tying a running machine back to the work
that produced it.

A clone is a perfectly good way to read, build and run the code. Writing it
back is a `templedb` workflow, not a pull request.
