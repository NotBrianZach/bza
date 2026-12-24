-- 86 — Common Thread: the player may argue, and the ruling may move
--
-- Additive and idempotent. One column.
--
-- ── WHAT THIS REVERSES ────────────────────────────────────────────────────
--
-- Migration 85 built the mode on "one ruling per set, and the ruling stands",
-- and app/api/connection/guess enforces it with a check that refuses a second
-- guess at a set that already has a verdict. The reasoning was sound and is
-- unchanged: once a set is ruled its thread is revealed, so a *second guess* is
-- not a second attempt at the puzzle, it is typing the answer in.
--
-- An appeal is not a second guess, and that distinction is the whole of this
-- migration. The guess is fixed. What the player disputes is the VERDICT on the
-- guess they already made — and the honest observation is that a referee reading
-- one sentence of prose against one sentence of committed thread gets it wrong
-- sometimes, in a mode whose own verdict list exists because "right or wrong" was
-- too coarse to describe what happens here. A mode that admits `other` as an
-- outcome has already conceded that the referee's first reading is not the last
-- word on what runs through a set.
--
-- So: the guess stands, the ruling does not.
--
-- ── THE RE-RULING MAY GO EITHER WAY ───────────────────────────────────────
--
-- Including down. A referee re-reading a generous `holds` with an argument in
-- front of it may conclude the guess was thinner than it looked, and this
-- deliberately does not stop it: an appeal that could only improve a verdict is
-- not a re-ruling, it is a free reroll, and a player would press it on every
-- outcome below `holds` without reading anything. The risk is what makes the
-- button mean something, and the interface says so before it is pressed.
--
-- ── IT IS A NEW ROW, NOT AN UPDATE ────────────────────────────────────────
--
-- `listen_turns` is append-only in this engine. Migration 85's own argument for
-- two rows per puzzle was that updating one in place "makes a turn a thing with a
-- lifecycle in an engine where a turn is an exchange that happened", and an
-- appeal that rewrote `guess_verdict` on the guess turn would be exactly that,
-- with the original ruling destroyed in the process. A player is owed the record
-- of what they were first told; that is half of what they are disputing.
--
-- So an appeal is a third turn, a child of the guess turn, carrying its own
-- verdict in the same `guess_verdict` column — the check constraint from 85
-- already admits the four values — and its own ruling in `reading`.
--
--   A  set    move_by 'partner', set_offerings = the items
--   B  guess  parent A, guess = the prose, guess_verdict, reading = the ruling
--   C  appeal parent B, appeal = the argument, guess_verdict, reading = the re-ruling
--
-- Three facts fall out of the graph for free, which is the same dividend 85
-- claimed for its second row: the original ruling survives verbatim, a set with
-- an appealed child is distinguishable from one without by looking at it, and a
-- branch taken from B before the appeal shows the verdict that stood *there*.
--
-- ── WHAT `revealed_commonality` IS NOT WRITTEN AGAIN FOR ──────────────────
--
-- The appeal row leaves it null. The thread was revealed on B, B is always this
-- row's parent, and `threadsRevealed` folds the path — so writing it twice would
-- hand the setter the same thread twice in a list whose only job is to stop it
-- laying that thread again.
--
-- Likewise `guess` stays null on an appeal. Non-null `guess` is what identifies a
-- guess turn (`isGuessTurn`), and an appeal is not one; the guess being argued
-- about is on the parent row, where it has not moved.
--
-- ── THE TALLY NOW HAS TO CHOOSE ───────────────────────────────────────────
--
-- `foldRecord` sums every verdict on the path, which was right when a set could
-- carry at most one. An appealed set carries two, and counting both would make a
-- single set contribute twice to a record of how the player is doing. The fold
-- therefore replaces the parent's verdict with the appeal's rather than adding
-- it — one set, one outcome, the latest one. That is in
-- frontend/lib/connection/puzzles.ts, not here; this comment exists because the
-- column is what makes it necessary.

alter table bza_public.listen_turns
  -- The player's argument against the ruling on the parent turn, verbatim.
  --
  -- Non-null is what identifies an appeal turn — see `isAppealTurn` in
  -- frontend/lib/connection/puzzles.ts, which is the one place that question is
  -- answered. Null on every other turn in this game and in the other eleven.
  --
  -- Stored rather than consumed, for the reason `guess` and `prediction` are: the
  -- re-ruling sitting beside it is uncheckable without it. It is also the only
  -- record of what the player actually said, and a verdict that moved on an
  -- argument nobody kept is a verdict nobody can audit.
  add column if not exists appeal text;

comment on column bza_public.listen_turns.appeal is
  'Common Thread only: the player''s argument against the ruling on the parent '
  'turn, verbatim. Non-null identifies an appeal turn, whose guess_verdict is a '
  're-ruling of the parent''s guess and may be better OR worse than it. The '
  'guess itself is not re-made — it stays on the parent row — because a set '
  'whose thread has been revealed cannot honestly be guessed at twice. Null on '
  'every other turn.';
