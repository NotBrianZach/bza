# Play a concept across media

Proposed design for BZA · Connections, the atlas and the reading library

## The bet

Can a player who recognizes an idea in one medium use it in another and tell where the analogy breaks? Give them a reason to revisit a turn a week later. The first release tests this in Embodiment and Translation. Ordinary play stays available with no concept prompts.

## One playable round

1. From the atlas entry for isometries and symmetry, choose **Play this idea → Embodiment**. The same action is available on an accepted book passage or a turn via **Explore an idea**. The board pins a small card with the concept, its source and a dismiss button.
2. The player describes a four-beat movement, left, left, pause, right. The partner proposes a drum pattern using low and high sounds in place of left and right. A text description is enough to play. No camera, exercise or sound is required.
3. **What stayed the same?** The player taps the movement and rhythm cards, selects “reflection” and writes “Swapping sides exchanges low and high, and doing it twice gets the original back.” The UI asks which feature maps to which. They pair left with low, right with high and pause with silence.
4. **Try to break it.** A competing answer reverses beat order. The player predicts the reflected pattern (high, high, silence, low) and explains why time reversal (high, silence, low, low) differs. A second challenge changes the source pattern to a palindrome. Can reversal now be detected from the result alone?
5. **Keep this connection** saves the explanation and its limits to the player's graph. Applying an operation twice to recover the input demonstrates an involution. That alone cannot establish a geometric reflection or preservation of distance. Show this gap and offer **Try a geometry question**, **Open Organum**, or **Find a passage**.
6. On a later visit offer a fresh example, such as a coordinate transformation. Ask for a prediction before revealing the old explanation. Only a separately verified practice answer may affect knowledge-point strength.

The exercise log remains independent. The player can record actual active minutes through the workout form. Workout duration, physical performance and private log notes play no role in the graph, interpreter or judge.

## What the player can do

| Action | Input | What changes |
| --- | --- | --- |
| Trace | A turn, a pair of turns, or an existing claim | See up to three plausible atlas concepts with a specific reason for each. Search manually or choose none. |
| Carry | A pinned concept and a different medium | Predict which feature survives, then play the next ordinary turn. Preserve game rules and partner attribution. |
| Break | A kept mapping | Change one feature, predict the outcome and find the smallest counterexample. Save the limit beside the original. |
| Revisit | A concept, source passage or previous game | Open the exact exchange, branch from it, or try a fresh practice item. |
| Bridge, later | Two concepts picked by the player | Traverse one declared atlas edge per move. Explain each edge with a new example. A creative jump can be saved privately without changing the atlas. |

Start with Trace, Carry and Break. Place them after a completed turn in TurnBlock, outside the reply composer. On phones use one dismissible sheet. In voice mode read one suggestion and its reason, then accept “next”, “keep”, “change idea” or “skip”. Require a deliberate keep action. A skipped prompt must never block the next move.

## Three distinct records

- **Game history.** ConnectionTurn.parent_turn_id defines ancestry. Resolve mode with lib/connection/switching.ts at that turn. Preserve move_by, legal and the original rulings. A ConnectionClaim relates two turns and has a holds, thin, no or null verdict. Keep that verdict visible. A null verdict means no ruling was available.
- **Personal interpretation.** A player may keep an example, analogy or counterexample even when a game judge disagreed. Draw these as dashed edges with a source link and the player's explanation. Mark suggestions with an outline until kept. A personal link carries no curriculum authority.
- **Atlas and learning evidence.** Use exact concept IDs from the selected ontology. Show canonical edges as solid with their actual predicates and directions. Keep the current verification and scheduling path as the only route to knowledge-point credit. A game ruling, a kept link and an automatic partner turn confer zero credit.

Show a compact neighborhood by default. Put the selected concept in the center with at most three kept examples, two canonical neighbors, and one reading or game. Expand on demand. The list view exposes equivalent actions and labels without relying on color. If two branches share a turn, its link appears once. A link made after a fork stays on that branch unless explicitly viewed in the all-examples list.

## Retrieval and proposals

1. Resolve the current turn and authorized ancestors server-side through lib/connection/graph.ts. Use the existing claim endpoints for explicitly paired turns. Never infer ancestry from turn_index. Exclude rejected moves as positive examples by default. Label partner moves and keep them available for critique.
2. Seed with the player's pinned concept, an accepted passage's exact concept, or namedConcepts over player-selected text. Offer manual atlas search on an empty result. Expand one hop only when the player asks for nearby ideas. Record edge predicate and direction. A parent concept does not automatically inherit a child's games or passages.
3. Rank exact pins first, then exact source matches, then named matches, then requested neighbors. Within a tier prefer a medium the player has not used for that idea, breaking ties by stable concept ID. Show the reason. Never force three results. An optional model may propose a mapping and failure case among the supplied IDs. Reject unknown IDs and references to unseen turns. Suggestions expire with the sheet.
4. Use lib/knowledge/connections.ts connectionsForMany for exact game and reading links. Use the existing knowledge_readings visibility rules and evidence-aware URLs. Show library unavailable separately from no passages. Never pass a whole book or the exercise log into a model.
5. For guided practice, use frontier and unmetPrerequisites in lib/concepts/traversal.ts. Only offer unlocked practice or a named prerequisite. Free exploration can visit any concept. Hand practice off to the existing practiceHref and /api/learn/verify flow. Keep answers and hints out of the next unaided question.

## Proposed persistence and API

Add a private connection_concept_links table. Reuse the repository's key types and ownership conventions. Each row represents a single player's interpretation.

| Field | Meaning and constraints |
| --- | --- |
| id, user_id, client_request_id | Server ID, authenticated owner and idempotency key unique per owner |
| session_id, turn_id, other_turn_id?, claim_id? | Primary turn plus optional comparison and claim, all in the same authorized session. Check the claim's endpoints. |
| concept_id, ontology_version | Canonical ID validated by the server when written. Preserve old links as unresolved if the ID disappears. |
| kind, mapping, limit | example, analogy or counterexample. Require a player-confirmed mapping of 1–500 characters. Limit is optional, up to 500 characters. |
| source, evidence_id?, created_at, updated_at | manual, passage or assisted. Resolve passage visibility at read time. |

Require owner-only row policies for all operations. Check source ownership on writes as well as reads. Cascade deletion from the turn or session and remove inaccessible passage references. Do not copy excerpts into the link table. Escape all rendered text. Exclude personal edges from public exports, shared boards and TempleDB by default. A later publication workflow needs independent opt-in, redaction and curator review.

| Proposed endpoint | Behavior |
| --- | --- |
| POST /api/connection/concepts/suggest | Accept a turn ID, optional partner turn and optional pin. Return up to three known IDs, reasons and proposed mappings. No writes. |
| POST /api/connection/concepts | Validate and save one confirmed interpretation. Replaying an identical request returns its original row. Reject changed payload under the same key. |
| GET /api/connection/concepts | Filter by session and focused turn, or exact concept ID. Cursor pagination, 20 rows by default. Resolve source visibility on every request. |
| PATCH or DELETE /api/connection/concepts/:id | Edit mapping or limit with updated_at conflict detection, or forget a link. Preserve game history and independent practice observations. |

Use the normal authenticated game session for the first release. If saving fails, retain the draft in the open sheet and show Retry. Keep normal turns playable during outages. No background ingestion of past games.

## Implementation and evaluation

1. **Read-only prototype.** Add a pure candidate resolver, a TurnBlock action, a pin card and return links from the concept page. Test exact matches, empty state, hidden books, game switches and siblings in the turn graph. No model calls required.
2. **Private links.** Add migration, authorization tests, CRUD, branch filtering and the concept neighborhood. Test cross-account access, deleted passages, double submission, concurrent edits and revoked access. Verify a kept link survives refresh without changing the atlas, game score or strength table.
3. **Transfer challenge.** Ship one curated transformation and counterexample per pilot concept. Try isometries and symmetry, determinant, and plane vectors. For determinant, compare two shears with the same area and different angles. For vectors, distinguish a displacement from the path taken. Allow challenge authors to specify acceptable invariants and known false positives.
4. **Evaluate before expanding.** Compare ordinary play plus concept labels against prediction plus counterexample with equal exposure time. Use unseen, independently scored items immediately and after seven days. Count first unaided responses per player and concept, report missing follow-ups, and track abandonment and dismissed prompts. A single-player pilot can reveal UX failures but cannot establish a learning effect.

The first ship decision is whether a player can reach an idea from an exchange, explain it, challenge it, and find the same evidence later without a single unearned mastery update.
