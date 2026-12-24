-- 85 — Common Thread: a set on the table, a guess, and a key nobody can read
--
-- Additive and idempotent. Three columns and one table.
--
-- ── The game, and why it needs anything at all ────────────────────────────
--
-- Every one of the eleven connection games is the same exchange with different
-- answers to the six questions in `GamePieces`: your offering → a reading of it →
-- a reply offering. Adding one of those is a data edit in
-- frontend/lib/connection/games.ts and touches no schema.
--
-- Common Thread is not one of those. It inverts the exchange. The partner lays
-- two to four offerings that share one thing, and the player's move is *prose* —
-- a guess at what they share — which a referee rules on. Three things in that
-- sentence have nowhere to live in `listen_turns`:
--
--  - **a set.** The row holds one `move_offering` and one `reply_offering`. A set
--    of three is not two offerings, and squeezing the first two into those
--    columns would make every reader of them wrong about what they are.
--  - **a prose move.** `move_offering` is already nullable in this database, so
--    the column needs nothing; the guess itself needs a column of its own.
--  - **a committed answer the player must not be able to read.** See below. This
--    is the whole reason there is a second table rather than three more columns.
--
-- ── THE KEY CANNOT LIVE ON THE TURN ───────────────────────────────────────
--
-- The /play client reads `listen_turns` directly with `select('*')` under RLS —
-- see frontend/lib/queries/connection.ts, which says so in its header and is right
-- to: reads going straight to Supabase is the design of the whole query layer. A
-- `commonality` column on `listen_turns` would therefore be in the browser from
-- the moment the set was laid, and the game would be over before it started.
--
-- "Strip it in the select" is the obvious fix and it is the bad one. It makes the
-- secret a property of every read path that remembers, forever, across every
-- future route — and this codebase has already paid for that shape once, in the
-- share-link route that has to re-list its columns by hand. One forgotten
-- `select('*')` is not a bug that degrades, it is the game silently not working
-- while appearing to.
--
-- So the key lives in a table with RLS enabled, **no policy at all**, and no
-- grant to `authenticated` or `anon`. Postgres enforces the secret. A browser
-- that asks for it gets nothing, a route that forgets to strip it cannot leak it
-- because it cannot read it, and the only thing that can is the service role the
-- judge route holds.
--
-- ── IT IS COMMITTED BEFORE THE GUESS, AND THAT IS THE POINT ───────────────
--
-- The key is written when the set is laid, not derived when the guess arrives.
-- Deriving it would be cheaper and would be the one unrecoverable cheat in the
-- mode: a referee that decides what the set shares *after* reading the guess can
-- never be wrong, and a player can never be right, because there was nothing
-- there to be right about.
--
-- Prediction documents this exact hazard in the mirror image. Its persona note
-- says an interpreter told not to be led "will swerve off an answer the player
-- correctly predicted, which penalises a good read and makes the one thing this
-- game is for impossible". Same failure, opposite direction: there the
-- interpreter must commit to its answer before seeing the guess; here the setter
-- must commit to the thread before the guess exists. Both are enforced by *when*
-- the row is written rather than by asking a model to be honest.
--
-- ── FOUR VERDICTS, NOT THREE ──────────────────────────────────────────────
--
-- `listen_claims` is three-valued (`holds`/`thin`/`no`) and migration 78 explains
-- why a boolean would be wrong there. This needs a fourth, and it is the most
-- interesting outcome the mode produces:
--
--   holds  the thread you named is the one the setter committed to
--   other  not the setter's thread — but what you named is genuinely there too
--   thin   you were reaching for it, and what you named is weaker than what is there
--   no     not there
--
-- Without `other`, a player who finds a *second* real thread through the set is
-- filed as wrong, which is both false and the opposite of what a section built on
-- connections that are explainable rather than exact should say. A set of three
-- things has more than one thread through it more often than not, and finding one
-- the setter did not see is a better move than finding the one it did.
--
-- Nullable while a ruling is in flight, for the reason migration 78 gives: a row
-- that keeps a null verdict is a guess whose referee call failed, which must stay
-- distinguishable from one that was refused.
--
-- ── BOTH ROWS STAY `legal` ────────────────────────────────────────────────
--
-- Same stance as migration 79's station turns. A wrong guess is not an illegal
-- move: the exchange happened, the ruling is its content, and the reveal is the
-- payoff. `legal = false` is for a move that established nothing and left nothing
-- on the table, which is not this.

-- ── listen_turns ─────────────────────────────────────────────────────────

alter table bza_public.listen_turns
  -- The set, ordered, as an array of the Offering shape in
  -- frontend/lib/connection/types.ts. Null on every turn of the other eleven
  -- games, and non-null is exactly what identifies a set-laying turn — see
  -- `isSetTurn` in frontend/lib/connection/puzzles.ts, which is the one place
  -- that question is answered.
  add column if not exists set_offerings jsonb,
  -- The player's own words. Null on a set-laying turn and on every turn of the
  -- other eleven games; non-null identifies a guess turn.
  add column if not exists guess text,
  add column if not exists guess_verdict text,
  -- The committed thread, copied out of listen_puzzle_keys onto the guess turn
  -- at the moment it is ruled.
  --
  -- Not a leak and not a duplicate. The key table answers "what was this set laid
  -- for", which must stay unreadable while the set is open; this column answers
  -- "what was the player told", which is public by the time it exists and is the
  -- payoff of the turn. Writing it rather than leaving the client to re-read the
  -- key is what lets the key table keep no grant at all.
  --
  -- A column rather than a sentence appended to `reading`, because the setter has
  -- to be handed the threads already used in this game so it does not lay the
  -- same one three times — and a rule that depends on parsing prose out of a
  -- reading is a rule that stops working the first time a referee phrases its
  -- ruling differently.
  add column if not exists revealed_commonality text;

do $$ begin
  alter table bza_public.listen_turns
    add constraint listen_turns_guess_verdict_check
    check (guess_verdict is null or guess_verdict = any (
      array['holds'::text, 'other'::text, 'thin'::text, 'no'::text]));
exception when duplicate_object then null; end $$;

comment on column bza_public.listen_turns.set_offerings is
  'Common Thread only: the ordered set of offerings laid for the player to find '
  'the thread through. 2-4 items. Null on every other game''s turns, and non-null '
  'is what identifies a set-laying turn. The thread itself is NOT here — see '
  'listen_puzzle_keys.';

comment on column bza_public.listen_turns.guess is
  'Common Thread only: the player''s guess at what the set shares, verbatim. '
  'Stored rather than consumed, for the reason listen_turns.prediction is: the '
  'ruling beside it is uncheckable without it.';

comment on column bza_public.listen_turns.revealed_commonality is
  'What the set was laid for, copied onto the guess turn when it is ruled. Null '
  'until then, and null forever on a set nobody guessed at. Always written, '
  'including on a `no` — a mode that withheld the answer on a miss would be one '
  'where being wrong teaches nothing.';

comment on column bza_public.listen_turns.guess_verdict is
  'How the guess was ruled. holds | other | thin | no. `other` means the thread '
  'named was not the setter''s but is genuinely there — the outcome a '
  'three-valued verdict would file as a failure. Null means the referee call '
  'failed, which is not the same as `no`.';

-- ── listen_puzzle_keys ───────────────────────────────────────────────────

create table if not exists bza_public.listen_puzzle_keys (
  -- One key per set-laying turn, and the turn is the identity: a set has exactly
  -- one committed thread and a thread belongs to exactly one set.
  turn_id uuid primary key
    references bza_public.listen_turns(id) on delete cascade,
  session_id uuid not null
    references bza_public.listen_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  -- THE SECRET. Written when the set is laid and never updated.
  commonality text not null,
  -- Which DJ laid it, so a set can be read back as somebody's taste rather than
  -- as a roll. Matches the id in frontend/lib/connection/djs.ts.
  setter text,
  created_at timestamptz not null default now()
);

create index if not exists listen_puzzle_keys_session_idx
  on bza_public.listen_puzzle_keys (session_id, created_at);

alter table bza_public.listen_puzzle_keys enable row level security;

-- NO POLICY, DELIBERATELY. RLS on with no policy denies every role that is not
-- the table owner or the service role, which is the entire point: the browser
-- holds an `authenticated` JWT and must not be able to read this table under any
-- query it can write. The revokes below are belt and braces against a future
-- blanket grant on the schema — see migration 63, which had to go back and align
-- legacy ACLs for exactly that reason.
revoke all on bza_public.listen_puzzle_keys from authenticated;
revoke all on bza_public.listen_puzzle_keys from anon;

comment on table bza_public.listen_puzzle_keys is
  'The committed thread through a Common Thread set, written when the set is '
  'laid and readable only by the service role. Separate from listen_turns '
  'because the client reads that table directly with select(*) under RLS, so a '
  'column there would be in the browser before the player guessed. Committed '
  'rather than derived at ruling time because a referee that decides what a set '
  'shares after reading the guess can never be wrong, and the player can never '
  'be right.';
