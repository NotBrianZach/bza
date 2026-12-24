-- 88 — revoke every share link nobody asked for
--
-- One UPDATE. No schema change, no new objects, no column changes.
--
-- ── WHAT THIS UNDOES ──────────────────────────────────────────────────────
--
-- Migration 78 added `listen_sessions.share_token` and the client began
-- minting one on every create, under the heading "shareable from the start".
-- The argument was about friction: sharing had been a switch you had to find
-- first, which made showing somebody a chain a two-step job, and a connection
-- game is a "do you see what I see", so the link ought to exist before you
-- want it.
--
-- The client stopped doing that on 2026-12-24 — `createSession` no longer
-- sends the column, so a new game is private and the null says so. This
-- migration applies the same decision to the games that were created while the
-- old default was in force. Without it, "private by default" would describe
-- only games made after a date nobody can see, and 47 of the 81 sessions live
-- at the time would still be carrying a link their owner never asked for.
--
-- ── THIS IS DESTRUCTIVE AND IT IS NOT REVERSIBLE FROM HERE ────────────────
--
-- The tokens are 18 random bytes. Nulling one does not "turn sharing off" in a
-- way that can be undone — pressing Share again mints a DIFFERENT token, so
-- every link already copied, pasted or sent stays dead forever. That is the
-- real cost of this migration and it is not hypothetical: 47 rows, the oldest
-- from 2026-11-05, and no way to know from here which of those links were
-- actually sent to somebody.
--
-- It was run anyway, deliberately, because the alternative is worse in a
-- quieter way: leaving them means the people most affected by the old default
-- are the only ones it is never fixed for.
--
-- The 47 (id, user_id, share_token, created_at, updated_at, title) were dumped
-- to CSV immediately before this ran. Restoring one is a single UPDATE if
-- somebody reports a dead link; without that dump this migration would have
-- been unrecoverable rather than merely irreversible.
--
-- ── WHY NOT A DEFAULT, OR A CONSTRAINT ────────────────────────────────────
--
-- Nothing here stops a future client from minting on create again. That is
-- correct: `setShared` mints legitimately every time an owner presses Share,
-- so the column cannot be constrained against holding a token, and a column
-- DEFAULT would be the wrong lever for a decision that belongs in one function
-- in `lib/queries/connection.ts`. The schema's job is to allow both states.
-- Which one a new row starts in is a product decision and it lives in code.
--
-- ── IDEMPOTENT ────────────────────────────────────────────────────────────
--
-- `where share_token is not null` makes a second run a no-op in the sense that
-- matters here. Note what it does NOT mean: run this again a week later and it
-- will revoke whatever was deliberately shared in between. This is a one-shot
-- cutover, not a policy that should be re-applied.

begin;

update bza_public.listen_sessions
   set share_token = null
 where share_token is not null;

commit;
