/**
 * The Armature — mathematics as a place you can walk.
 *
 * Each of the 21 major spheres of influence carries one area of the concept
 * map, so the areas in `atlas.ts` acquire a geography. The model is
 * Logical Journey of the Zoombinis: a region is not a place that happens to
 * contain a puzzle, it is a place whose character IS one idea.
 *
 * ── THE NAME ──────────────────────────────────────────────────────────────
 *
 * Derived from Armat Sur, the tabletop setting this geography and all 21 of
 * its city names come from, and deliberately not the same word — this is a
 * learning surface and that is a game, and the two should not be mistaken for
 * each other.
 *
 * "Armature" was chosen over the other derivations because it happens to mean
 * the right thing. An armature is the internal framework a sculpted form is
 * modelled onto: invisible in the finished piece, and the only reason the
 * finished piece stands up. That is what a prerequisite graph is to a subject,
 * so the name says what the thing is rather than only where it came from.
 *
 * The map image still carries its original title, because it is the original
 * drawing and redrawing it to hide that would be worse than crediting it.
 *
 * ── WHY THIS IS WORTH HAVING HERE AND NOT ONLY IN THE GAME ────────────────
 *
 * The atlas is a list of nineteen areas and two hundred concepts, and a list
 * is the one shape that cannot answer "where am I and what is near me". The
 * map can. It also makes COVERAGE visible as terrain: `regionCoverage` reads
 * the real `atlasCoverage`, so the parts of mathematics nothing is written for
 * are a thin scatter of pins rather than a number in a table — and
 * Nadda-zalan, the frontier region that teaches nothing, stops being a
 * conceit and starts being literally true.
 *
 * ── THE DIFFERENCE FROM THE GAME'S COPY ───────────────────────────────────
 *
 * The armat-sur session runner carries this same table as a dated SNAPSHOT of
 * area and concept ids, because it plays offline from a Python stdlib server
 * and cannot reach a Cloudflare worker. Here there is no such constraint:
 * `AREAS` is imported, and `armatureProblems()` fails the build-time check if a
 * region names an area that does not exist. The snapshot's whole failure mode
 * — ids rotting silently under a rename — cannot happen on this side.
 *
 * So if the two ever disagree, THIS one is right. The game's copy is the one
 * that needs re-syncing.
 *
 * ── WHAT THIS DOES NOT ENCODE ─────────────────────────────────────────────
 *
 * Not the prerequisite order of mathematics. `km` is distance from the
 * continental center and travelling outward broadly runs rules → structure →
 * change → analysis, but it is a storyteller's escalation and not a
 * curriculum: Schalfrend holds a foundation at 6200 km. The authoritative
 * order is `gatingPrerequisitesOf` in registry.ts, which walks real `needs`
 * edges and looks through unwritten nodes. Nothing here may gate anything.
 */

import { AREAS, type AtlasCoverage } from './atlas'

/** The image, and its intrinsic size — marker positions are fractions of it. */
export const ARMATURE_MAP = {
  src: '/armature/world-map.png',
  width: 1392,
  height: 1130,
} as const

/**
 * The continental center, the origin every distance in the setting is measured
 * from ("4300 km from the continental center").
 *
 * Placed at Mt. Lumingrad, which the map draws north-east of the Central Sea.
 * The two regions nearest the center — Ringed Mountains at 900 km and Hasspab
 * at 1000 km — sit either side of it, which is the check that it is right.
 *
 * It matters because the compass bearings in the source material are relative
 * to THIS point rather than to the middle of the picture. Kalvent is "south
 * western" while sitting slightly above the image's vertical center.
 */
export const ARMATURE_CENTER = { x: 0.600, y: 0.375 } as const

/** What a region does with mathematics. Two of the 21 do none. */
export type RegionRole = 'teaching' | 'broker' | 'frontier'

export interface Region {
  id: string
  name: string
  epithet: string
  /** Distance from the continental center, in km, per the source material. */
  km: number
  /** An area id from `AREAS`. Absent for the two that teach nothing. */
  area?: string
  /**
   * The nodes of `area` this region holds when ANOTHER region owns that area.
   *
   * Areas merge when their remnants reach the stub floor; places do not. This
   * keeps a region on the map with its own mathematics after its area has been
   * absorbed. The owner is the region naming the same `area` without a share.
   * Coverage counts these nodes here and not at the owner. Ids that have since
   * been authored simply stop counting: their subject's region has them.
   */
  areaShare?: string[]
  /**
   * Authored subjects (`ONTOLOGIES`) whose material belongs to this place.
   *
   * ── Why this field has to exist ───────────────────────────────────────
   *
   * The atlas is two partitions, not one. `AREAS` are the mapped
   * areas, every one of which is unwritten by construction — a map node
   * carries no knowledge points. The authored subjects are siblings of them in
   * the composed graph, and they hold EVERY written concept there is.
   *
   * Stated without a count on purpose. This sentence read "the ten authored
   * subjects ... ALL 62 written concepts" and both numerals were stale by two
   * subjects and eighteen concepts, because nothing reads them and so nothing
   * went red. The claim that does work here is the partition, which is true at
   * any size; `atlasCoverage` is where the figures live, and
   * `regionCoverage` below prints them per region on every run.
   *
   * So a map that only knew about `area` would shade every region "nothing
   * written" and be a picture of exactly the half of mathematics there is
   * nothing in. A test caught that; it is the reason this field was added.
   *
   * The attribution is EDITORIAL and local to this file. `atlas.ts`
   * deliberately keeps the two partitions apart, and nothing here changes
   * that — `regionCoverage` adds the counts up for display and no walk,
   * gate or prerequisite reads it. `armatureProblems` checks that every
   * authored subject is claimed exactly once, so a newly authored subject
   * cannot quietly fail to appear anywhere on the map.
   */
  authored?: string[]
  /**
   * Concepts this place is most characteristically about. Must be in `area`.
   *
   * THREE, OR EVERY UNWRITTEN NODE THE REGION HAS LEFT IF THAT IS FEWER. Decided
   * 2026-12-29, when Hasspab and Tellgrad had no spare node between them. An
   * emptied slot is refilled while the region has a node to spend. When it has
   * none, the list gets shorter: the concept that left was written, and the region
   * still shows it through `authored`. Do not take a node from another region to
   * keep the number up. `armatureProblems` checks the count.
   */
  anchors?: string[]
  role?: RegionRole
  /**
   * Why this mathematics belongs to this place.
   *
   * The load-bearing field, and the only one that is an opinion. Every
   * assignment was drawn from a city's most distinctive institution, and the
   * sentence is stored so the choice can be argued with — a reader who thinks
   * Hasspab should hold statistics rather than number theory needs to see the
   * claim in order to reject it. Change `area` and `because` together or this
   * file starts lying.
   */
  because: string
  /**
   * Position on the map, as a fraction of its width and height.
   *
   * Read off the drawn map by eye, off the red dot its own key calls "major
   * city / settlement" — a different KIND of claim from everything above,
   * which came out of the setting's prose. Approximate on purpose: the map
   * prints "Terrain and distances are approximate" in its key, and a marker
   * needs to land on the right coastline, not the right pixel. The test that
   * guards them checks each against the region's stated compass bearing from
   * `ARMATURE_CENTER`, which catches a region placed on the wrong side of the
   * world without claiming a precision neither source has.
   */
  xy: { x: number; y: number }
}

export const REGIONS: Region[] = [
  {
    id: 'ringed-mountains', name: 'Ringed Mountains', epithet: 'Land of The Golden Dragon',
    km: 900, area: 'algebra-foundations', xy: { x: 0.647, y: 0.301 },
    // Three authored subjects land here: the rules of number, the manipulation
    // of expressions, and the rational expressions built out of both.
    authored: ['arithmetic-foundations', 'expressions-and-equations', 'rational-expressions'],
    // `absolute-value` was the third anchor until the twentieth promotion wrote
    // it into `arithmetic-foundations`. An anchor must be a node of `area`, so a
    // promotion empties the slot rather than leaving it, and `armatureProblems`
    // says so loudly — the one check this table has that the game's copy does
    // not. `absolute-value-equations` replaces it: the node directly above the
    // one that left, still in the area, and still about the bars, so the
    // region's character is unchanged.
    //
    // It is NOT the refill rule krull's slot has used twice. There the
    // replacement inherited the departing node's place as a ROOT of the area
    // view; this one does not and cannot, because `linear-inequalities` is its
    // other prerequisite and is still a node here, gating it from inside. So
    // "the node that was next" is the durable half of that rule and "which
    // became a root" was a property of an area being authored bottom-up.
    anchors: ['word-problems', 'linear-inequalities', 'absolute-value-equations'],
    because: 'The Golden Scribes are trained at Zurramat\'s palace in literacy, rhetoric and "the principles of the golden law" — the rules every other region\'s practice is then interpreted under. The centre of the continent holds the rules everything else is derived from.',
  },
  {
    id: 'hasspab', name: 'Hasspab', epithet: 'The Aether Sepulcher',
    km: 1000, area: 'abstract-algebra', xy: { x: 0.551, y: 0.449 },
    // `number-theory` was merged into `abstract-algebra` on 2026-12-25. Tellgrad
    // owns the merged area; this region keeps the number theory in it.
    areaShare: ['prime-distribution', 'analytic-number-theory'],
    // `division-algorithm` was the first anchor until the thirty-ninth promotion
    // wrote it into `arithmetic-foundations`. An anchor must be a node of `area`,
    // so a promotion empties the slot rather than leaving it, and
    // `armatureProblems` says so loudly — the one check this table has that the
    // game's copy does not. This is the fifth refill and the first out of this
    // region.
    //
    // IT IS ALSO THE FIRST REFILL WHERE THE REGION GAINED NOTHING IN EXCHANGE.
    // Every previous one — Ringed Mountains', Druuvruke's twice, Paravgrad's —
    // sent its node to a subject the SAME region claims in `authored`, so the
    // slot emptied and the region's written count went up in the same edit.
    // `arithmetic-foundations` is claimed by Ringed Mountains and has been since
    // the `number-and-arithmetic` area was retired, so this region hands over a
    // node and still reports nothing written. That is honest and not a bug:
    // `regionCoverage` attributes material by SUBJECT, the subject is claimed
    // once, and claiming it twice is precisely what `armatureProblems` rejects.
    // Worth knowing before somebody reads Hasspab's zero as a stalled region.
    //
    // KRULL'S REFILL RULE NAMES `euclidean-algorithm` AND IS DECLINED, which is
    // the first time that rule has been turned down rather than found
    // inapplicable. The rule is "the node that was next" — the dependent that
    // inherits the departing node's place — and there is exactly one here, so it
    // applies cleanly. The trouble is structural rather than editorial: a
    // dependent inherits the place because the promotion just wrote its last
    // unwritten prerequisite, which makes it the node in the area MOST likely to
    // be promoted next. `euclidean-algorithm` needs `division-algorithm` and
    // `gcd-and-lcm`, both authored as of this edit, so it is READY now. Applying
    // Krull's rule would hand the slot to the one node guaranteed to empty it
    // again, and Druuvruke's third anchor has already turned over twice for want
    // of that observation. So the rule is kept and its precondition is stated:
    // take the node that was next UNLESS the promotion that freed the slot also
    // made that node ready.
    //
    // `quadratic-reciprocity` replaces it, picked off the region's own `because`
    // the way Paravgrad's fallback does. That sentence says number theory is "the
    // mathematics that feels found rather than built, inscribed rather than
    // invented", and quadratic reciprocity is the theorem that most answers to
    // it: an unexpected symmetry between two primes that nobody designed. It is
    // also seven unwritten layers up the area's chain, so the slot should hold.
    // `fermat-euler` and `cryptographic-number-theory` were the other deep
    // candidates and are the wrong flavour — both are the mathematics being USED,
    // which is the built half of that sentence rather than the found half.
    //
    // ── THE SIXTY-FIRST PROMOTION: THIS REGION'S SECOND REFILL, AND THE FIRST
    //    TIME IT GAINED COVERAGE IN EXCHANGE ─────────────────────────────────
    //
    // `modular-arithmetic` was the middle anchor until the sixty-first promotion
    // authored it into `congruences-and-residues`, the nineteenth subject. So
    // the slot emptied again, for the reason above and by the same mechanism.
    //
    // THE INVERSE OF WHAT HAPPENED LAST TIME, AND IT ANSWERS A COMPLAINT THIS
    // BLOCK RECORDED. The paragraph above says this region "lost an anchor
    // without gaining any coverage", because the departing node's material went
    // to `arithmetic-foundations`, which Ringed Mountains claims. This departure
    // founded a subject instead of joining one, and a founded subject is
    // unclaimed, so it is claimed HERE — the `authored` entry below is this
    // region's first. Hasspab stops reporting nothing written, and the thing
    // that fixed it is not a different attribution rule but a departure that
    // produced a subject of its own.
    //
    // KRULL'S REFILL RULE NAMES `linear-congruences` AND IS DECLINED, which is
    // the second time that rule has been turned down and the first time its own
    // stated PRECONDITION is what turns it down. The rule is "the node that was
    // next" — the dependent that inherits the departing node's place — and the
    // precondition the fortieth promotion attached to it is "UNLESS the
    // promotion that freed the slot also made that node ready".
    // `linear-congruences` needs `modular-arithmetic` and nothing else, so this
    // promotion made it ready by definition. Handing it the slot would hand it
    // to the one node guaranteed to empty it again, which is exactly the trap
    // the precondition was written for. So the rule applied cleanly, its
    // precondition fired, and the slot goes one step further up the same chain.
    //
    // `chinese-remainder` REPLACES IT, and it is the first refill anywhere
    // chosen by BOTH established rules at once. It is Krull's "node that was
    // next" taken one step beyond the node the precondition excludes — the
    // dependent of the dependent, still on the chain the departure walked — and
    // it is durable in the way the fifty-ninth promotion asked for and the
    // sixtieth found wanting: it needs `linear-congruences`, which is unwritten,
    // so it cannot be promoted out from under this region until some other
    // promotion lands first. It is also the Paravgrad fallback's answer. That
    // rule is to pick off the region's own `because`, which says number theory
    // is "the mathematics that feels found rather than built, inscribed rather
    // than invented" — and the Chinese remainder theorem is named for the text
    // that recorded it rather than for anyone who designed it, which is as
    // literal a reading of "inscribed" as this area has to offer.
    //
    // The durability is worth one promotion at best and this block says so
    // rather than claiming more, because the sixtieth promotion's own finding
    // was that a node chosen for not being promotable tends to be made
    // promotable by the next run — the gate of a durable node is often the
    // area's best next candidate. Here that gate is `linear-congruences`, which
    // this promotion made ready and which is now the cheapest filing on the
    // map. If it is taken, this slot turns over a third time, and the right move
    // then is the one this file's tenth-turnover note prescribes: re-read `area`
    // and `because` together rather than patch the list again.
    //
    // ── THE THIRD TURNOVER, AT THE SEVENTIETH PROMOTION ────────────────────
    //
    // IT WAS TAKEN, AND THE PARAGRAPH ABOVE PREDICTED THIS CORRECTLY ONE RUN
    // AFTER ITS OWN PREDICTION FAILED — so the two halves of that block score
    // one each, and the half that was right is the pessimistic one. The
    // sixty-second authored `linear-congruences` and the seventieth authored
    // `chinese-remainder` itself, which is this slot's third turnover in four
    // promotions. The durability argument has now been overtaken twice in a row
    // on this one chain, which is enough to state as a rule rather than a run of
    // bad luck: ON A DRAINED CHAIN DURABILITY IS NOT A PROPERTY AN ANCHOR CAN
    // HAVE. A node is durable here because its gate is unwritten, and the gate
    // of a durable node sitting one step above authored material is precisely
    // the area's cheapest next filing — so choosing for durability selects the
    // node most likely to have its gate written next. The right use of the
    // criterion is as a TIE-BREAK, never as the reason.
    //
    // KRULL'S RULE RETURNS TWO AND ITS PRECONDITION EXCLUDES BOTH, which is the
    // first time the precondition has had to turn down more than one candidate.
    // The rule is "the dependent that becomes a root" and the precondition is
    // "UNLESS the promotion that freed the slot also made that node ready".
    // `chinese-remainder` had TWO dependents in this area — `fermat-euler`, which
    // needs `exponent-rules` as well, and `diophantine-equations`, which needs
    // `pythagoras` — and both of those second prerequisites were already
    // authored, so this promotion made BOTH dependents ready and both became
    // roots. The precondition fires twice for the same reason it fires once:
    // handing the slot to a node this promotion made ready hands it to a node
    // guaranteed to empty it again.
    //
    // SO THE DISTANCE CRITERION DECIDES, AND IT RETURNS EXACTLY ONE. Measured at
    // the shallowest UNANCHORED depth, with the two excluded dependents set
    // aside: `prime-distribution` is one unwritten prerequisite away and is an
    // anchor already; `quadratic-reciprocity` is two away and is an anchor
    // already; `cryptographic-number-theory` and `analytic-number-theory` are
    // both two or more away. `primitive-roots` is ONE unwritten prerequisite
    // away — `fermat-euler`, which is ready — and is not an anchor. One node at
    // the shallowest unanchored depth means the choice is forced once the
    // criterion is stated, which is the most a judgement of this kind can be.
    //
    // AND IT READS RIGHT AGAINST THE `because`, which is the check no
    // `armatureProblems` pass can make and the one the tenth-turnover note says
    // to fall back on. The region's reason is that number theory "feels found
    // rather than built, inscribed rather than invented". A primitive root is the
    // most literal instance of that in the whole area: there is no formula that
    // produces one, you test candidates until one generates every class, and the
    // discrete logarithm is hard in exactly the direction that makes the
    // generator feel discovered rather than designed. Mage-priests reading law
    // off basalt is the right picture for a quantity you can only find by
    // looking.
    //
    // ITS DURABILITY IS WORTH ONE PROMOTION AT BEST AND THIS BLOCK SAYS SO
    // RATHER THAN CLAIMING MORE, because that is the rule above applied to this
    // choice honestly. `primitive-roots` needs `fermat-euler`, which is now one
    // of the two cheapest fillings on this chain, so the next promotion out of
    // this area is the one most likely to empty the slot a fourth time. It is
    // chosen on distance and on the `because`, and the durability is noted as a
    // consequence rather than offered as a reason.
    //
    // THE SEVENTY-FIRST SPENT THAT DURABILITY IMMEDIATELY AND DID NOT EMPTY THE
    // SLOT, WHICH IS THE HALF THE NOTE ABOVE GOT WRONG. It authored
    // `fermat-euler` — one of the two fillings that note names — so
    // `primitive-roots` is now READY and the single property it was chosen for is
    // gone, after exactly one promotion as predicted. But the slot did not turn
    // over: the node that left was the anchor's GATE, not the anchor, so
    // `primitive-roots` is still a node of `number-theory` and
    // `armatureProblems` has nothing to say. "Empties the slot" and "spends the
    // durability" are different events and the note above ran them together; a
    // promotion empties a slot only by authoring the anchor ITSELF.
    //
    // THE ANCHOR IS LEFT ALONE ANYWAY, which is Burdervruke's eighth-departure
    // precedent applied rather than cited — the same situation, the second region
    // to reach it. Two tenses in the block above are now in the past for that
    // reason and the fit argument is not: a primitive root is still the thing you
    // can only find by looking, the `because` still reads right, and nothing
    // about the choice has been shown wrong. The durability criterion is marked
    // spent rather than quietly re-applied to a different node, because
    // re-picking on a criterion that has just expired is how an anchor list
    // starts churning once per promotion.
    //
    // WHAT THE NEXT PROMOTION OUT OF THIS AREA INHERITS is a region whose three
    // anchors are `quadratic-reciprocity` (two unwritten prerequisites away,
    // behind `primitive-roots`), `primitive-roots` (ready) and
    // `prime-distribution` (one away, behind `asymptotic-comparison`). So no
    // durable node is available to prefer and the honest reading is that this
    // region has run out of the property the sixtieth's note asked for. The
    // further fact that settles it: SIX nodes are left here and the literal floor
    // in tests/atlas.mjs trips at four, so this area has exactly one departure
    // left before a human has to answer the merge question atlas-foundations.ts
    // reserves. Churning the anchor list is not the problem worth solving here.
    //
    // THE SEVENTY-SECOND TOOK THAT LAST DEPARTURE AND COST THIS REGION NOTHING,
    // which is the first time in five departures from `number-theory` that an
    // anchor was neither emptied nor spent. `diophantine-equations` was not an
    // anchor, and — unlike the sixty-second's and the seventy-first's departures,
    // each of which authored some anchor's gate — it is not a prerequisite of
    // any of the three. `quadratic-reciprocity` still waits on `primitive-roots`,
    // `prime-distribution` still waits on `asymptotic-comparison`, and
    // `primitive-roots` was already ready when that promotion began. All three
    // anchors are exactly as the paragraph above left them.
    //
    // AND THE DURABILITY THE PARAGRAPH ABOVE SAYS THIS REGION HAS RUN OUT OF IS
    // BACK, BY A ROUTE THAT NOTE DID NOT CONSIDER. Its argument was that on a
    // live chain no anchor can be durable, because a durable node is one whose
    // gate is unwritten and the gate of such a node is the area's own cheapest
    // next filing — so choosing for durability selects the node most likely to
    // have its gate written next. That argument is about an area that can still
    // release nodes. This one cannot: FIVE nodes are left and the literal floor
    // trips at four, so no promotion may depart from here at all until a person
    // answers the merge question. While that holds, every node here is durable
    // and the criterion cannot discriminate between them — which is the same
    // conclusion as "no durable node is available to prefer" reached from the
    // opposite direction, and is a second reason not to re-pick. Durability has
    // stopped being a property of the node and become one of the area, and if
    // the merge question is ever answered in a way that frees this area again,
    // this paragraph expires with it.
    //
    // `primitive-roots` WAS THEN AUTHORED, after the 2026-12-25 merge freed the
    // area, so its slot was refilled. An anchor must be a node of this region's
    // share, and two nodes of the share were not anchors already:
    // `cryptographic-number-theory` and `analytic-number-theory`. The first is
    // excluded by the rule above, because this promotion is what made it ready and
    // the next one could empty the slot again. `analytic-number-theory` waits on
    // two unwritten nodes, `prime-distribution` and `analytic-continuation`, so it
    // will hold. It also suits the `because`: reading the primes off the zeros of
    // one function is as near as the subject comes to finding a law already
    // inscribed. `areaShare` keeps only live nodes, so `primitive-roots` left it;
    // the region still holds the concept, through `authored`.
    //
    // `cryptographic-number-theory` went the same way on 2026-12-29 and was no anchor. The
    // three anchors are now the whole share, so the next one authored has no refill here.
    //
    // DECIDED THE SAME DAY: `quadratic-reciprocity` IS THE LAST TO LEAVE THIS AREA, and
    // this region then has two anchors, under the rule on `anchors` above. It is chosen
    // over `unique-factorisation-domains` and `galois-theory` because its one
    // prerequisite is in `congruences-and-residues` already and whether a is a square
    // mod p is a question the engine can mark. That puts the area at five live nodes,
    // where the floor keeps the other two on the map. They stay unwritten there until a
    // person merges the area with another.
    //
    // IT LEFT ON 2026-12-30, into `congruences-and-residues`, so this region still holds it
    // through `authored`. The two anchors below are every node left in the share.
    authored: ['congruences-and-residues'],
    anchors: ['analytic-number-theory', 'prime-distribution'],
    because: 'Mage-priests read divine law off a sepulcher of basalt and desert glass cut down into bedrock. Number theory is the mathematics that feels found rather than built, inscribed rather than invented — which is how Hasspab treats its law.',
  },
  {
    id: 'druuvruke', name: 'Druuvruke', epithet: 'Mountains Of Steeled Green',
    km: 1500, area: 'euclidean-geometry', xy: { x: 0.438, y: 0.331 },
    // Solids with the plane: the Stone Diggers cut in three dimensions.
    authored: ['plane-geometry', 'solid-measure'],
    // `distance-and-midpoint` was the middle anchor until it was authored into
    // `plane-geometry`. An anchor must be a node of `area`, so a promotion
    // empties the slot rather than leaving it — and `armatureProblems` says so
    // loudly, which is the one check this table has that the game's copy does
    // not. `isometries-and-symmetry` replaced it: still synthetic, still about
    // what a cut preserves, and still in the area.
    //
    // AND THEN IT WENT THE SAME WAY, one promotion later, so this slot has now
    // turned over twice into the same subject. `plane-transformations` replaces
    // it, and the choice needs saying because neither established refill rule
    // picks it. Krull's rule is "the node that was next" — the dependent that
    // inherits the departing node's place — and there is none to inherit it
    // here: `isometries-and-symmetry`'s only dependent anywhere is
    // `binary-operations`, in `abstract-algebra`, so an anchor cannot be taken
    // from it. (The dependent is unchanged and the locator is not: the
    // seventy-fourth authored it into `operations-and-axioms`, so it is a
    // concept rather than a node of that area. The argument is untouched — a
    // dependent outside the area could not supply an anchor then and cannot
    // now, and being authored puts it further out of reach rather than nearer.)
    // Paravgrad's fallback is to pick off the region's own `because`,
    // and this region's two other anchors already hold the compass and the
    // straight line it describes. What is left is the node holding the
    // departing node's CONTENT: the same translations, rotations and
    // reflections, written on coordinates. It is the first Druuvruke anchor
    // from the analytic half of the area, which the region's `authored` list
    // does not contradict — the guild's argument is about measurement either
    // way, and the merge that put both halves in one area is what makes the
    // distinction a matter of style here rather than of boundary.
    //
    // AND THEN IT WENT THE SAME WAY AGAIN, one promotion later, into
    // `plane-geometry` for the third consecutive time — so this slot has now
    // turned over three times and every occupant has left by the same route.
    // `loci-and-regions` replaces it, and for the second time running neither
    // Krull's rule nor the content rule can pick the refill. Krull's needs a
    // dependent in the area to inherit the slot and the departing node has no
    // dependent anywhere in the atlas at all. The content rule picked the last
    // occupant because it held the departing node's material; nothing left in
    // the area holds any of THIS one's, whose content was the four maps written
    // on coordinates and all of which went with it.
    //
    // So the region's own `because` decides, which is Paravgrad's fallback, and
    // it has exactly one clause the other two anchors do not already spend. The
    // compass is `constructions` and the straight line is `lines-in-the-plane`;
    // what is left is the elected assemblies "that have to agree where the line
    // goes", and a locus is precisely the set of points a condition agrees on —
    // with the region rather than the boundary being what `loci-and-regions`
    // adds to it. It also keeps the analytic-half presence in this region that
    // the last occupant introduced, which is worth keeping rather than
    // accidental: the guild's argument is about measurement, and a shaded
    // region is a measured claim about where a cut may fall.
    //
    // A note for whoever meets the fourth turnover: five of this area's seven
    // remaining nodes are analytic and the two that are not are both anchors
    // already. If this slot empties again, the honest answer may be that the
    // region's `because` has been fully spent and the clause wants rewriting
    // rather than a fourth anchor hunted out of what is left.
    anchors: ['constructions', 'loci-and-regions', 'lines-in-the-plane'],
    because: 'The Stone Digger Guild cuts straight lines through mountains for a living, under elected assemblies that have to agree where the line goes. Compass, straightedge, and an argument about measurement.',
  },
  {
    id: 'krull', name: 'Krull', epithet: 'The Stalwart Machine',
    km: 1900, area: 'linear-algebra', xy: { x: 0.535, y: 0.164 },
    authored: ['vectors-and-independence', 'matrices-and-determinants'],
    // `vector-spaces` was the first anchor until the twentieth promotion wrote
    // it into `vectors-and-independence`. An anchor must be a node of `area`,
    // so the slot had to be refilled rather than left — `armatureProblems` says
    // so loudly, which is the one check this table has that the game's copy
    // does not. `basis-and-dimension` replaced it because it inherited the
    // departing node's place in the area exactly: it was the node directly
    // above the axioms and became one of the two roots of the area view.
    //
    // AND THEN IT WENT THE SAME WAY, into the same subject, two promotions
    // later — so this slot has now turned over twice for the same reason and
    // the replacement is chosen on the same rule. `rank-nullity` inherited the
    // departing node's place exactly as it had inherited the axioms': it was
    // the node directly above it and is now one of the three roots of the area
    // view. The pattern worth reading off this is that a region anchoring on
    // the ROOT of a growing area will be refilled every time that area is
    // authored out from underneath it, and the refill is always the node that
    // was next.
    //
    // AND A THIRD TIME, into the same subject again, at the thirtieth
    // promotion. The prediction above held and the rule picked the refill, but
    // it had TWO candidates to choose between for the first time and the rule's
    // two halves came apart on them. `diagonalisation` and `least-squares` both
    // name `rank-nullity` in their own `needs`, so both are "the node that was
    // next"; only `least-squares` INHERITED its place, because
    // `diagonalisation` has `eigenvalues` above it inside this area and so did
    // not become a root. So "the dependent that becomes a root" is the half
    // that discriminates and "the node directly above" is the half that
    // happened to agree twice. `diagonalisation` is an anchor already in any
    // case, so taking it would have shrunk the region to two.
    //
    // It also reads right against the `because`: the Runeforger guild makes
    // things that have to work, and least squares is the answer you give when
    // the system cannot be solved exactly — which is every real measurement a
    // fabricator takes.
    //
    // AND A FOURTH TIME, into the same subject AGAIN, at the forty-first
    // promotion — and this is the turnover where the documented rule returned
    // NOBODY. Both halves failed together: the departing node's only in-area
    // dependent is `singular-value-decomposition`, which did not become a root
    // (`spectral-theorem` sits above it inside the area) and is not "the node
    // directly above" either. So the area view SHRANK from three roots to two
    // with no substitution, and for the first time in four turnovers the refill
    // was a judgement rather than a derivation.
    //
    // `dual-spaces` took the slot, on the surviving half of the rule rather
    // than on taste. It is the area's other root — the half the thirtieth
    // promotion identified as the discriminating one — and the area has exactly
    // two READY nodes, which are exactly its two roots: this one and
    // `eigenvalues`. `eigenvalues` is an anchor already, so taking it would
    // have shrunk the region to two, and this was the only ready node available
    // to fill the slot. An anchor on a growing area is a claim about where a cut
    // may fall, and pointing it at a node whose prerequisite is written is that
    // claim made about territory somebody can reach.
    //
    // THE TEMPTING ALTERNATIVE WAS `numerical-linear-algebra` and it is worth
    // recording why it lost, because on the `because` alone it wins: a guild
    // that fabricates things which have to work is exactly conditioning and
    // floating point. It sits at the far end of this area's unwritten spectral
    // chain — it needs the SVD, which needs the spectral theorem, which needs
    // diagonalisation — so anchoring on it would point the region at material
    // no learner can reach from here for several promotions, which is the
    // opposite of what the other three anchors do.
    //
    // AND A FIFTH TIME, AT THE FORTY-SECOND PROMOTION, which took the refill
    // the paragraph above had just chosen. `dual-spaces` is a concept of
    // `vectors-and-independence` now — the seventh node of this area to land in
    // that one subject — so the slot emptied again one promotion later, and
    // this region has now lost an anchor to the same subject five times out of
    // five.
    //
    // THE RULE RETURNED NOBODY AGAIN, AND FOR A STRONGER REASON THAN LAST
    // TIME, which is the part worth keeping. At the fourth turnover the rule
    // failed because the departing node's only in-area dependent did not become
    // a root. Here it fails because the departing node has NO DEPENDENTS AT ALL
    // — nothing in the build names `dual-spaces` in a `needs` or an `exercises`
    // — so there was no candidate for "the dependent that becomes a root" to
    // reject. A rule that returns nobody because its candidate was disqualified
    // and a rule that returns nobody because it had no candidate are different
    // failures, and only the second one is permanent: no later authoring can
    // make this node's dependents become roots, because it has none. So the
    // rule is not merely exhausted for this slot, it is inapplicable to this
    // KIND of departure, and the next run should expect a judgement rather than
    // look for a derivation.
    //
    // `cayley-hamilton` TAKES THE SLOT, ON THE CRITERION THE FOURTH TURNOVER
    // USED TO REJECT ITS ALTERNATIVE rather than on a fresh argument. That note
    // rejected `numerical-linear-algebra` for sitting at the far end of the
    // unwritten spectral chain, and the test it was applying is DISTANCE FROM
    // WRITTEN MATERIAL: an anchor on a growing area is a claim about where a cut
    // may fall, and pointing it at territory nobody can reach makes the claim
    // about nothing. Measured that way the area's nodes sort cleanly.
    // `eigenvalues` is ready now; `diagonalisation` and `cayley-hamilton` are
    // one promotion behind it, both needing only `eigenvalues` and material
    // that is already written; `spectral-theorem` is two behind, and the SVD,
    // the quadratic forms, the Jordan form, the matrix exponential and the
    // numerics are three or more. Two of the three shallowest are anchors
    // already, so the third is the only one left at that depth — the choice is
    // forced once the criterion is stated, which is the most a judgement can be.
    //
    // It also reads right against the `because`, which is the check an
    // `armatureProblems` pass cannot make: the Runeforger guild makes things
    // that have to work, and Cayley–Hamilton says a matrix satisfies a law
    // written in its own terms — with the least such law deciding whether the
    // thing comes apart into independent pieces or not. A forge cares which
    // relation an object cannot escape.
    //
    // THE REGION'S READY-NODE COUNT IS NOT ASSERTED HERE AND DELIBERATELY. The
    // fourth turnover's note leaned on "this area has exactly two ready nodes
    // and they are its two roots", which was true when written and is the kind
    // of sentence the forty-first promotion's own first draft got wrong by
    // predicting rather than computing. The area has ONE ready node now
    // (`eigenvalues`) and one root (the same), and that figure is asserted in
    // tests/atlas.mjs by the group that moved it rather than restated here.
    //
    // AND A SIXTH TIME, AT THE FIFTY-THIRD PROMOTION, which took the one ready
    // node the paragraph above declined to count on. `eigenvalues` is a concept
    // of `matrices-and-determinants` now — the first node of this area to land
    // in a subject that had REFUSED it in writing — so this region has lost an
    // anchor six times out of six, and for the first time to a subject other
    // than `vectors-and-independence`.
    //
    // THE RULE FAILED A THIRD WAY, AND THIS ONE IS NOT A FAILURE OF NERVE. At
    // the fourth turnover the rule's single candidate was disqualified for not
    // becoming a root; at the fifth there was no candidate at all, the departing
    // node having no dependents. Here the rule WORKS and is useless: the
    // departing node's in-area dependents are `diagonalisation` and
    // `cayley-hamilton`, both of them became roots of the area view — the
    // discriminating half of the rule, satisfied twice over — and both are
    // already anchors of this region. So the rule returned two correct answers
    // and neither can fill a slot, since filling it with an existing anchor
    // would shrink the region to two and `armatureProblems` wants three. That is
    // worth separating from the other two failures: a rule whose output is
    // always already in the set it is meant to extend is not exhausted by
    // circumstance, it is inapplicable to a region whose anchors already sit at
    // the shallow end of its own area.
    //
    // `spectral-theorem` TAKES THE SLOT, ON THE CRITERION THE FIFTH TURNOVER
    // STATED rather than on a fresh argument — twice running now that the
    // criterion rather than taste has decided it. The test is DISTANCE FROM
    // WRITTEN MATERIAL: an anchor on a growing area is a claim about where a cut
    // may fall, and pointing it at territory nobody can reach makes the claim
    // about nothing. Measured after this promotion the area sorts cleanly again.
    // `diagonalisation` and `cayley-hamilton` are ready, and both are anchors
    // already. At the next depth there is exactly ONE node: `spectral-theorem`,
    // which needs `diagonalisation` and `inner-product-spaces`, and the second
    // of those is written. Everything else is two or more behind —
    // `jordan-normal-form` needs both new roots, `quadratic-forms` needs the
    // spectral theorem, `matrix-exponential` needs `power-series` in another
    // area, and the numerics need the SVD. One node at the shallowest unanchored
    // depth means the choice is forced, which is the most a judgement can be.
    //
    // It also reads right against the `because`, which is the check no
    // `armatureProblems` pass can make: the Runeforger guild fabricates things
    // that conduct aether — arrays of conducting elements and what they do to
    // what passes through — and the spectral theorem says a SYMMETRIC array
    // comes apart into independent directions with real factors. A coupling
    // matrix that is symmetric because the coupling is mutual is the forge's own
    // object, and the theorem is the statement that such a thing has modes.
    //
    // THE REGION'S READY-NODE COUNT IS STILL NOT ASSERTED HERE, for the reason
    // the previous turnover's note gives. The area has TWO ready nodes now and
    // two roots and they are the same two; the figures live in tests/atlas.mjs
    // with the group that moved them.
    //
    // AND A SEVENTH TIME, AT THE FIFTY-FOURTH PROMOTION, and this one did NOT
    // take the refill the paragraphs above had just chosen — `spectral-theorem`
    // is still here. It took one of the two incumbents the sixth turnover could
    // not use as a refill because they were anchors already. `cayley-hamilton`
    // is a concept of `matrices-and-determinants` now, the second node of this
    // area to land in that subject in consecutive promotions, so this region
    // has lost an anchor seven times out of seven.
    //
    // THE DOCUMENTED RULE WORKED, FOR THE FIRST TIME SINCE THE THIRTIETH, and
    // the mechanism is worth reading because the departing node supplied its own
    // successor. `jordan-normal-form` is the departing node's only dependent
    // anywhere, and its two `needs` were `diagonalisation` and
    // `cayley-hamilton` — so writing one of the two moved it from TWO
    // prerequisites away to one, which is exactly what put it at the shallowest
    // unanchored depth. The anchor promoted its heir.
    //
    // BUT THE DISCRIMINATING HALF OF THE RULE STILL FAILS, which is why this is
    // the distance criterion's pick rather than the rule's. The thirtieth
    // turnover established that "the dependent that becomes a ROOT" is the half
    // that does the work and "the node directly above" is the half that happens
    // to agree; `jordan-normal-form` did NOT become a root, because it names
    // `diagonalisation` as well and that is still a node of this area. So the
    // rule's reliable half returns nobody for the fourth turnover running, and
    // what picks the refill is the test the fifth and sixth both used.
    //
    // MEASURED THAT WAY THE AREA SORTS CLEANLY AND THE CHOICE IS FORCED.
    // `diagonalisation` is ready and is an anchor already. At the next depth —
    // one unwritten prerequisite, and that one ready — there are exactly TWO
    // nodes: `spectral-theorem`, which is an anchor already, and
    // `jordan-normal-form`, which is not. Everything else is two or more
    // behind: `quadratic-forms` needs the spectral theorem, `matrix-exponential`
    // needs `power-series` in another area, and the numerics need the SVD. One
    // node at the shallowest UNANCHORED depth means the choice is forced once
    // the criterion is stated, which is the most a judgement can be — and the
    // criterion has now decided three turnovers running.
    //
    // It also reads right against the `because`, which is the check no
    // `armatureProblems` pass can make: the Runeforger guild fabricates arrays
    // of conducting elements, the spectral theorem says a symmetric array comes
    // apart into independent modes, and the Jordan form is what the array looks
    // like when it does NOT — too few independent directions, and a block that
    // cannot be broken up. A forge that casts a thing which has to work cares
    // most about the defective case, and the region now anchors on the two
    // outcomes and the choice of basis that distinguishes them.
    //
    // A NOTE FOR THE EIGHTH TURNOVER, since the pattern is now seven for seven.
    // Every anchor this region has lost went to an authored subject the region
    // itself claims, and `diagonalisation` is the next ready node. If it goes,
    // the shallowest unanchored depth will hold `quadratic-forms` and
    // `matrix-exponential` and possibly the SVD, so the criterion will return
    // more than one for the first time and this comment's run of forced choices
    // ends. The honest tie-break then is the `because` rather than another
    // distance measure.
    //
    // AND AN EIGHTH TIME, AT THE FIFTY-SIXTH PROMOTION, WHICH IS THE TURNOVER
    // THE NOTE ABOVE PREDICTED — eight for eight, and the prediction was right
    // about the shape and wrong in one entry, which is worth separating because
    // the two halves age differently.
    //
    // RIGHT ABOUT THE SHAPE: the criterion returned MORE THAN ONE for the first
    // time, so the run of forced choices is over and the `because` had to
    // decide. `diagonalisation` is a concept of `matrices-and-determinants` as
    // of the fifty-sixth, the THIRD node of this area to land in that subject in
    // consecutive promotions.
    //
    // WRONG IN ONE ENTRY, and recorded rather than quietly corrected.
    // `matrix-exponential` is NOT at the shallowest unanchored depth: its two
    // `needs` were `diagonalisation` and `power-series`, and writing the first
    // left it one behind the second — but `power-series` is itself unready, its
    // own `needs` being `convergence-tests` and `polynomial-functions`, neither
    // written. A node one prerequisite away from an UNREADY node is not one
    // prerequisite away in the sense the criterion means. So the depth measure
    // has to be "one unwritten prerequisite AND that one ready", which is how
    // the fifth and sixth turnovers actually applied it; the note above
    // paraphrased it as a plain count and the paraphrase picked up a node the
    // real measure excludes. Measured properly the shallowest unanchored depth
    // holds exactly TWO: `quadratic-forms` and `singular-value-decomposition`,
    // both one behind `spectral-theorem`, which is ready and is an anchor
    // already. `numerical-linear-algebra` is behind the SVD and so two away.
    //
    // SO THE `because` DECIDED IT, FOR THE FIRST TIME IN THIS REGION, AND IT
    // PICKED THE SVD. The argument is about what the other two anchors already
    // claim rather than about either candidate alone. `spectral-theorem` and
    // `jordan-normal-form` are the two outcomes of ONE question — a square map
    // of a space to itself either comes apart into independent directions or
    // does not — and `quadratic-forms` is a third anchor on that same question,
    // since the signature it classifies by is the signs of the very eigenvalues
    // the spectral theorem produces. Anchoring there would narrow the region
    // onto one question answered three ways. The SVD drops the squareness: EVERY
    // array whatever comes apart into a rotation, a scaling and a rotation, and
    // the scaling factors are how much gets through in each direction. A guild
    // fabricating shields and ignition surfaces is making things that take
    // aether in on one face and deliver it on another, which is not a map of a
    // space to itself; and "how few elements carry most of the effect" is a
    // question about manufacture in a way that a signature is not. So the three
    // anchors become the clean case, the defective case, and the general case —
    // which is a region rather than a chain.
    //
    // WHAT THIS TURNOVER DOES NOT SETTLE, said plainly because the `because`
    // deciding is weaker than the criterion deciding. `quadratic-forms` is a
    // perfectly good anchor for this guild and the argument above is a
    // preference between two defensible readings, not a derivation. If a later
    // run finds the region's offerings skewing toward decomposition and away
    // from stability, swapping the SVD out for it is a small change and this
    // paragraph is the permission.
    //
    // A NOTE FOR THE NINTH TURNOVER. The slot that would empty next is
    // `spectral-theorem`, which is now READY and is one of the two nodes this
    // promotion unlocked. If it goes, both remaining anchors
    // (`jordan-normal-form`, `singular-value-decomposition`) stay nodes, the
    // shallowest unanchored depth becomes `quadratic-forms` ALONE — the SVD
    // having been taken and `numerical-linear-algebra` still two away — and the
    // criterion is forced again. So the run of forced choices may resume, and
    // the candidate this turnover argued against is the one it would return.
    //
    // AND A NINTH TIME, AT THE FIFTY-SEVENTH PROMOTION. Nine for nine:
    // `spectral-theorem` is a concept of `matrices-and-determinants` now, the
    // FOURTH node of this area to land in that subject in consecutive
    // promotions. The note above got the conclusion right and one step of the
    // reasoning wrong, and the two are separated here because the wrong step is
    // the one that will recur.
    //
    // RIGHT ABOUT THE OUTCOME: `quadratic-forms` is alone at the shallowest
    // unanchored depth and takes the slot, so the criterion decides it and the
    // run of forced choices resumes after one turnover's break. The candidate
    // the eighth argued against is the one the ninth is handed, which is what
    // that turnover's closing permission paragraph pre-authorised.
    //
    // WRONG ABOUT `numerical-linear-algebra` BEING "STILL TWO AWAY", and the
    // mistake is the eighth turnover's own mistake made a second time in the
    // opposite direction. Depth is "one unwritten prerequisite, AND that one
    // ready" — a measure whose second clause moves when ANY node is written,
    // not only the node being counted. `numerical-linear-algebra` needs the SVD
    // and `gaussian-elimination`; the SVD was unready, so the node was two
    // away; writing `spectral-theorem` made the SVD ready and therefore made
    // the numerics ONE away, without touching either of them. So a promotion
    // changes the depth of nodes two steps behind it, and a prediction that
    // reads the depth table as it stands will be wrong about them. The
    // conclusion survives anyway, and it is worth saying why rather than
    // claiming a near miss: `quadratic-forms` is at depth ZERO after this
    // promotion — its only `needs` was the departing node, so it is ready
    // outright — and depth zero is shallower than the numerics' depth one. The
    // note reached the right answer by comparing one against two when the real
    // comparison was nought against one.
    //
    // It also reads right against the `because`, which is the check no
    // `armatureProblems` pass can make, and the eighth turnover's own argument
    // is what makes this one easy. That turnover declined `quadratic-forms` on
    // the ground that the region would then anchor three times on ONE question
    // — a square map of a space to itself either comes apart into independent
    // directions or does not — and it chose the SVD to buy the general case
    // instead. That purchase is made and is not undone by this: the anchors
    // become `jordan-normal-form` (the defective case), the SVD (the general
    // case) and `quadratic-forms`, which is not the clean case restated but the
    // SIGNS of what the clean case produces. A Runeforger guild cares whether a
    // coupling array amplifies or damps what passes through it, and that is the
    // signature rather than the decomposition. The region now reads: when does
    // an array fail to come apart, how much gets through a general one, and is
    // the thing stable.
    //
    // A NOTE FOR THE TENTH TURNOVER. Two of the three anchors are READY
    // (`jordan-normal-form`, `singular-value-decomposition`) and the third is
    // ready too (`quadratic-forms`), so for the first time every anchor of this
    // region is one promotion from gone and the next turnover could be any of
    // them. Whichever goes, the shallowest unanchored depth will hold
    // `numerical-linear-algebra` — at depth one behind the SVD, or at depth
    // zero if the SVD is what went — and `matrix-exponential` will still be
    // held by `power-series`, which is unready and not one step from ready. So
    // the criterion returns ONE again. The thing to watch instead is the AREA:
    // five nodes against a floor literal of five, so the tenth turnover is also
    // the promotion that raises the merge question in atlas-structures.ts, and
    // an anchor on an area that is about to be merged is a claim with no
    // referent. That is the point at which this region's `area` and `because`
    // should be re-read together rather than its anchor list patched again.
    //
    // RULED ON BY A PERSON, 2026-12-05, on question `46580ab04d72` — which asked
    // whether this region needs a refill RULE or whether its anchors should move
    // off nodes that are all promotion candidates. THE ANCHORS STAY, because
    // moving them is arithmetically impossible: the area has five nodes, three
    // are these anchors and all three are candidates, so the two that remain
    // (`numerical-linear-algebra`, `matrix-exponential`) cannot fill three slots.
    // A question that reads as a choice between two repairs had only one.
    //
    // AND AN ANCHOR SITTING ON A CANDIDATE IS NOT A FAULT TO REPAIR, which is
    // the part worth keeping. It follows from the rule ontology-chance.ts states
    // and ontology-structure.ts turned into the third guard column: an armature
    // anchor is a COST, never a block, and it ranks nothing. A factor that only
    // ever adds work to one side of a choice may not decide one — so it may not
    // disqualify a refill either, and "every anchor is one promotion from gone"
    // describes a bill, not a defect.
    //
    // THE RULE IS THE ONE THIS NOTE ALREADY COMPUTED, now stated as a rule: the
    // shallowest unanchored depth. It returns `numerical-linear-algebra` for the
    // tenth turnover and `matrix-exponential` for the eleventh. An ELEVENTH is
    // therefore the last one with a refill at all, and the TWELFTH is where
    // `area` and `because` get re-read together — not the tenth, which is what
    // the paragraph above expected. The floor half of that paragraph is also
    // superseded: every AREAS-wide floor site now reads territory, so a
    // departure from here no longer raises the merge question and an anchor here
    // is not a claim about to lose its referent. See the forty-third promotion's
    // group in tests/atlas.mjs.
    anchors: ['jordan-normal-form', 'quadratic-forms', 'singular-value-decomposition'],
    because: 'The Runeforger guild fabricates objects that conduct aether — shields, ignition surfaces, industrial equipment — which is arrays of conducting elements and what they do to what passes through them. A city named The Stalwart Machine keeps its mathematics in matrices.',
  },
  {
    id: 'paravgrad', name: 'Paravgrad', epithet: 'The Northmost Port',
    km: 2000, area: 'trigonometry', xy: { x: 0.522, y: 0.150 },
    authored: ['triangle-trigonometry'],
    // `law-of-sines-cosines` was the first anchor until it was authored into
    // `triangle-trigonometry`, the second concept of the subject this region
    // already claims. An anchor must be a node of `area`, so a promotion out of
    // `trigonometry` empties the slot and `armatureProblems` says so loudly.
    //
    // THE DOCUMENTED REFILL RULE DOES NOT APPLY HERE, AND THAT IS WHY THIS
    // COMMENT IS LONGER THAN KRULL'S. Krull's slot has turned over twice on the
    // rule "the refill is the node that was next" — the departing anchor was
    // the root of a growing area, and the node directly above it inherited both
    // its place and the anchor. That rule needs a node above the departing one.
    // This one had NONE: no node in this area and no concept anywhere named
    // `law-of-sines-cosines` as a need, so nothing inherited its place and
    // there was no successor to promote into the slot.
    //
    // So the refill is chosen on the region's own `because` instead, which is
    // what that field is for. The Black Fleet navigates — "position is an angle
    // to a star and a bearing off a coast you cannot see" — and the departing
    // node was the triangulation one, the node that turns two bearings and a
    // distance into a position. The nearest remaining node about COMBINING
    // angles is `angle-sum-identities`: resolving one bearing into another is
    // that identity and nothing else in the area is. `radians` was the other
    // candidate and is a change of UNIT, which is not what a fleet does.
    //
    // Reordered as well as refilled, which the old list is the argument for:
    // `law-of-sines-cosines` sat first while needing nothing else here, so the
    // list began with a node that depended on none of the others. These three
    // are now in dependency order — `angle-sum-identities` rests on
    // `pythagorean-identity` which rests on `unit-circle`, and
    // `polar-coordinates` rests on `radians` which rests on `unit-circle` — so
    // the circle comes first, which is also the order a reader walks them in.
    anchors: ['unit-circle', 'angle-sum-identities', 'polar-coordinates'],
    because: 'The Black Fleet works the northmost water, where position is an angle to a star and a bearing off a coast you cannot see. Forty-four thousand people with no formal law and a very great deal of navigation.',
  },
  {
    id: 'rubneb', name: 'Rubneb', epithet: 'The Veiled Swamp',
    km: 2000, area: 'probability', xy: { x: 0.550, y: 0.572 },
    // The SECOND authored subject in the uncertainty half of the atlas, claimed
    // here because `chance-and-events`' one concept was promoted out of this
    // region's own area by the forty-fifth promotion. `armatureProblems`
    // requires every authored subject to be claimed exactly once, so a new
    // ontology appearing nowhere in this table fails loudly — which is the one
    // check this table has that the game's copy does not.
    //
    // THE SLOT THE NOTE SAID WOULD EMPTY HAS EMPTIED, AND THE FORTY-SEVENTH
    // PROMOTION PAID IT. An anchor must be a node of `area`, and
    // `conditional-probability` is now a concept of `chance-and-events`, so
    // leaving it here would make `armatureProblems` report
    // "Rubneb anchors on conditional-probability, which is not in probability".
    // That is the loud failure this table has instead of a silent one, and it is
    // the reason the refill is part of the same edit as the promotion.
    //
    // THE SLOT THEN EMPTIED A SECOND TIME, EXACTLY AS THE NOTE SAID IT WOULD,
    // AND THE FORTY-EIGHTH PROMOTION PAID IT WITH THE FALLBACK THE NOTE NAMED.
    // The forty-seventh refilled with `bayes-theorem` and recorded in the same
    // breath that the slot was immediately unsafe, because that node declared
    // `conditional-probability` and nothing else and so was ready the moment it
    // shipped. It was taken one promotion later. The refill is `markov-chains`,
    // which is what the previous note already identified as the
    // reading-preserving fallback and the only one left in this area — so this
    // turnover cost no judgement at all, which is the argument for naming a
    // fallback at the time rather than leaving the next run to re-derive one.
    //
    // THE READING IS UNCHANGED AND IS WHAT RULED EVERYTHING ELSE OUT. The three
    // anchors are the arithmetic of a random quantity — expectation, the
    // variable itself, and conditioning — and `markov-chains` is conditioning
    // along TIME: the next state depends on this one and on nothing earlier,
    // which is a conditional probability used as a mechanism rather than as an
    // answer. The distributions and the limit theorems stay ruled out however
    // ready they look, and `stochastic-processes` and
    // `measure-theoretic-probability` are the machinery rather than the
    // arithmetic, which leaves nothing else in the area that fits.
    //
    // AND THIS SLOT IS NOW SAFE FOR THE FIRST TIME IN FOUR PROMOTIONS, which is
    // worth saying because the previous two notes had to say the opposite.
    // `markov-chains` needs `eigenvalues`, and ontology-matrices.ts declines
    // that by name in two places, so the node cannot become ready until that
    // refusal is overturned. Durability did not CHOOSE it — there was no
    // competing candidate once the reading was applied — and the distinction
    // matters, because the forty-seventh deliberately refused to let durability
    // decide between two live options and this run had only one. The next time
    // this slot empties there is no fallback left to name, and that is the fact
    // for whoever gets there.
    //
    // THE SLOT EMPTIED A THIRD TIME IN THREE PROMOTIONS AND THE "NO FALLBACK
    // LEFT" ABOVE WAS WRONG, WHICH IS WORTH MORE THAN THE REFILL. The
    // forty-ninth promoted `random-variables`, so that anchor had to go — an
    // anchor must be a node of `area` and it is now a concept of
    // `chance-and-events`. The refill is `variance-and-covariance`.
    //
    // WHY THE NOTE ABOVE WAS WRONG IS A SHAPE AND NOT A SLIP. It ruled things
    // out by CATEGORY — "the distributions and the limit theorems stay ruled out
    // however ready they look", and `stochastic-processes` and
    // `measure-theoretic-probability` as "the machinery rather than the
    // arithmetic" — and then concluded "nothing else in the area fits". Those
    // categories cover `discrete-distributions`, `continuous-distributions`,
    // `joint-distributions`, `law-of-large-numbers`, `central-limit-theorem`,
    // `stochastic-processes` and `measure-theoretic-probability`: seven of the
    // nine non-anchor nodes. `variance-and-covariance` and
    // `transformations-of-variables` belong to no category it named, so the
    // sweep never reached them and the conclusion did not follow. An
    // exhaustive-sounding enumeration over CATEGORIES has to be checked against
    // the node LIST, because what it misses is exactly what it had no word for.
    //
    // AND THE READING PICKS IT CLEANLY RATHER THAN ADMITTING IT GRUDGINGLY. The
    // three anchors are the arithmetic of a random quantity, and variance IS an
    // expected value — E of the squared deviation from the mean — so the
    // region's own `because`, "both are expected value, and the swamp is where
    // somebody is always computing one", applies to it more directly than it did
    // to the variable itself, which is the OBJECT rather than arithmetic on it.
    //
    // THIS SLOT IS SAFE AND THE OTHER ONE IS NOT, which is the reverse of the
    // position after the forty-eighth. `variance-and-covariance` needs
    // `expectation`, which is unwritten, so it cannot become ready until that is
    // authored. But `expectation` is itself an anchor here and the forty-ninth
    // made it READY — it needs `random-variables`, now written, and
    // `sigma-notation`, written long since — so it is the single unrefused ready
    // node on the map and the next promotion will almost certainly take it. When
    // it does, the slot it empties can be refilled with `variance-and-covariance`
    // again only if THIS slot has not already taken it, which it has. So the
    // fallback after that is `transformations-of-variables`, the second node the
    // category sweep missed: a function of a random variable is arithmetic on a
    // random quantity, and the fifth concept of `chance-and-events` now teaches
    // the discrete case of exactly that. Named here deliberately, because the
    // forty-eighth's note proved that naming a fallback at the time is what
    // stops the next run re-deriving one.
    //
    // THE SLOT EMPTIED A FOURTH TIME IN FOUR PROMOTIONS, EXACTLY AS THE
    // PARAGRAPH ABOVE PREDICTED, AND THE NAMED FALLBACK IS WHAT PAID IT. The
    // fiftieth promoted `expectation`, which that paragraph called "the single
    // unrefused ready node on the map" and expected to go next; so the refill is
    // `transformations-of-variables`, the second node the category sweep missed
    // and the one named here in advance for precisely this turnover. Naming it
    // at the time cost the fiftieth no judgement at all, which is now the third
    // consecutive refill a predecessor's note has decided — and the argument for
    // the practice rather than for any one of the names.
    //
    // THE READING PICKS IT AS WELL AS THE LIST DID, which is worth checking
    // rather than assuming when a fallback is inherited. The three anchors are
    // the arithmetic of a random quantity. A transformed variable's
    // distribution is arithmetic ON a random quantity — the node's own `is`
    // puts a Jacobian in it — and `chance-and-events`' sixth concept now
    // teaches the discrete one-variable case of exactly that: W = 2X + 1 moves
    // four entries, Y = |2X − 3| merges them, and the expectation of each is
    // computed. So the region's authored subject reaches the new anchor rather
    // than merely sitting beside it.
    //
    // AND THIS SLOT IS UNSAFE AGAIN, FOR THE SAME REASON AS LAST TIME AND IN A
    // DIFFERENT SLOT. `transformations-of-variables` needs
    // `joint-distributions` and `change-of-variables`, neither written, so IT
    // cannot become ready. But `variance-and-covariance` needed only
    // `expectation`, which the fiftieth wrote, so that anchor is now READY —
    // and it is the only unrefused ready node this area has. The fifth turnover
    // is therefore one promotion away, and this time there is genuinely nothing
    // left to name: of the area's eight non-anchor nodes, the forty-ninth's
    // category sweep covered seven and the eighth is `expectation`, now a
    // concept. So whoever empties this slot next has to either widen the
    // reading or argue that the region does not need three anchors — which is a
    // decision about the game's map and not a bookkeeping one.
    //
    // THE SLOT EMPTIED A FIFTH TIME IN FIVE PROMOTIONS, EXACTLY WHERE THE
    // PARAGRAPH ABOVE SAID IT WOULD, AND THE REFILL IS `law-of-large-numbers` —
    // WHICH MEANS THE READING WAS WIDENED AND THE THREE-ANCHOR SHAPE KEPT. Of
    // the two exits that paragraph offered, this is the first; the second was
    // measured and refused, and the measurement is the part worth keeping.
    // Dropping to two anchors is not a local edit. Every one of the nineteen
    // regions in this table carries exactly three, and tests/atlas.mjs asserts
    // `length === 3` for THIS region in three separate promotion groups — so the
    // cheap-looking option would have falsified three claims other runs made
    // deliberately, and left this region the only two-anchor region on the map,
    // to save overturning one refusal. That is the argument, and it is arithmetic
    // rather than taste.
    //
    // WHY THE CATEGORY REFUSAL DID NOT SURVIVE CONTACT WITH THE REGION'S OWN
    // `because`. The forty-eighth's sweep ruled out "the distributions and the
    // limit theorems ... however ready they look" and the forty-ninth repeated
    // it, and both were ruling out by CATEGORY — the exact move the forty-ninth
    // then proved unsound when it found that same sweep had never reached two of
    // the nine nodes. Checked against the sentence instead: the `because` names
    // two things, an order court pricing a sentence in money owed and "a seasonal
    // raid whose return nobody can promise". The second is not one expectation.
    // It is a long-run average — the raid is run season after season and the
    // takings settle somewhere — and `law-of-large-numbers` is that clause stated
    // as a theorem. The three anchors are the arithmetic of a random quantity,
    // and a sample mean is arithmetic ON random quantities carrying a claim about
    // where it lands; the fit is closer than `transformations-of-variables`,
    // which the fiftieth took by reaching for a Jacobian.
    //
    // AND THE SLOT IS SAFE, WHICH IS WHY IT BEAT `discrete-distributions`. That
    // node is the OTHER thing the fifty-first promotion made ready, so filling
    // the slot with it would have emptied the slot again at the next promotion —
    // choosing on purpose the failure four notes above complain about. This node
    // names `variance-and-covariance`, now written, AND `sequence-convergence`,
    // a node of `sequences-and-series` that nothing has touched and that no
    // promotion out of THIS area can reach, so it cannot become ready from here.
    // For the first time since the forty-sixth, no anchor of this region is
    // ready at all: `transformations-of-variables` waits on two unwritten nodes
    // and `markov-chains` waits on a refusal in ontology-matrices.ts. The next
    // promotion out of `probability` will not empty this slot.
    //
    // THE FALLBACK AFTER THAT, named here because naming one has now decided
    // four refills in a row — and this time the enumeration is checked against
    // the LIST and not against categories, which is the whole lesson of the
    // paragraph above. After this edit the area holds nine nodes, three are
    // anchors, and the other six are `discrete-distributions`,
    // `continuous-distributions`, `joint-distributions`, `central-limit-theorem`,
    // `stochastic-processes` and `measure-theoretic-probability`. Two of those
    // six are machinery rather than arithmetic and four are a distribution or a
    // limit theorem; of the four, the long-run-average clause reaches exactly one
    // besides the node taken here, and `central-limit-theorem` is it. So that is
    // the named fallback, with a caveat whoever takes it should read: the clause
    // stretches further for the law of large numbers than for the central limit
    // theorem, which is about the SHAPE of the fluctuation rather than about the
    // return settling. One refill left in the reading, and then this question is
    // genuinely open.
    //
    // THE FIFTY-SECOND PROMOTION CONFIRMED THE PARAGRAPH ABOVE IT: THE SLOT DID
    // NOT EMPTY. It took `discrete-distributions`, which is exactly the node the
    // fifty-first declined to name here because naming it would have emptied the
    // slot again one promotion later. Five turnovers in five promotions, then
    // one promotion with none — and the difference is not luck but the one
    // decision made against the grain of the obvious choice. That is the whole
    // case for the practice four notes above complain about the absence of:
    // choosing a refill that CANNOT become ready is what buys a slot a quiet
    // promotion, and this is the first evidence that it works rather than the
    // fourth assertion that it should.
    //
    // THE ENUMERATION ABOVE IS NOW FIVE RATHER THAN SIX, which is the one thing
    // in it that moved. The area holds eight nodes, three are anchors, and the
    // non-anchor five are `continuous-distributions`, `joint-distributions`,
    // `central-limit-theorem`, `stochastic-processes` and
    // `measure-theoretic-probability`. The named fallback is unchanged and is
    // still `central-limit-theorem`, with the caveat above still attached. And
    // the slot is safe for a second promotion running, by a stronger fact than
    // last time: none of the three anchors is ready, and NO node of this area is
    // ready at all, so no promotion out of here is even available until
    // `sequence-convergence`, `definite-integral` or `eigenvalues` is written.
    //
    // THE SLOT EMPTIED A SIXTH TIME, AND THE PARAGRAPH ABOVE IS WHERE THE
    // MISTAKE IS: IT NAMED THE THREE WRITINGS THAT WOULD UNBLOCK THIS AREA AND
    // THEN DID NOT NOTICE THAT ONE OF THEM HAD ALREADY HAPPENED. `eigenvalues`
    // was authored at the fifty-third, two promotions before that sentence was
    // true of anything, so `markov-chains` was ready from that moment and the
    // fifty-fifth took it. The refill is `central-limit-theorem`, which is
    // exactly the fallback the fifty-first named and the fifty-second confirmed —
    // the fifth refill in a row a predecessor's note has decided, and the
    // argument for the practice rather than for the name.
    //
    // WHAT THE ERROR WAS, PRECISELY, BECAUSE IT IS NOT THE CATEGORY MISTAKE THE
    // NOTES ABOVE KEEP CATCHING. "No node of this area is ready at all" was a
    // measurement, and it was correct when it was taken. What made it wrong was
    // a promotion in ANOTHER AREA: `eigenvalues` is a node of `linear-algebra`,
    // and writing it made a node of `probability` ready without one line of this
    // file or of atlas-uncertainty.ts changing. So a safety claim about an anchor
    // is only as durable as the slowest of the prerequisites it rests on,
    // including the ones outside the region — and this note had even listed the
    // relevant one by name. A list of what would unblock you is not a safety
    // argument unless somebody re-reads it.
    //
    // THE READING STRETCHES AND THE CAVEAT STANDS, WHICH IS WHY THIS IS RECORDED
    // AS A COST. The region's `because` names "a seasonal raid whose return
    // nobody can promise", and the fifty-first read the second clause as a
    // long-run average settling somewhere, which is `law-of-large-numbers` said
    // as a theorem. `central-limit-theorem` is about the SHAPE of the
    // fluctuation around that settling rather than about the settling, so it sits
    // one step further from the sentence than any anchor here has. It is taken
    // anyway, for the arithmetic the fifty-first wrote down: every one of the
    // nineteen regions carries exactly three anchors and tests/atlas.mjs asserts
    // `length === 3` for this region in several promotion groups, so dropping to
    // two is not a local edit. Whoever widens the reading next should widen the
    // `because` with it rather than stretching the same sentence a third time.
    //
    // AND THE SLOT IS SAFE, BY THE TEST THE FIFTY-FIRST INTRODUCED AND APPLIED
    // TO THE WHOLE PREREQUISITE CHAIN RATHER THAN TO ONE STEP OF IT.
    // `central-limit-theorem` needs `law-of-large-numbers` and
    // `continuous-distributions`, both nodes of this area; the first waits on
    // `sequence-convergence` in `sequences-and-series` and the second on
    // `definite-integral` in `integration`, and nothing has touched either. So
    // this anchor is two writings away from ready and both of them are outside
    // this area — which is the same shape as the error above, named deliberately
    // so that the next reader checks those two ids rather than this sentence.
    //
    // THE ENUMERATION IS NOW FOUR. The area holds seven nodes, three are
    // anchors, and the non-anchor four are `continuous-distributions`,
    // `joint-distributions`, `stochastic-processes` and
    // `measure-theoretic-probability`. Two of those are machinery rather than
    // arithmetic, `continuous-distributions` is a distribution and
    // `joint-distributions` is a distribution — so the long-run-average clause
    // reaches NONE of the four and there is no fallback left inside the reading.
    // That is the third time this slot has been declared out of candidates, and
    // twice the declaration was wrong; what is different is that the two earlier
    // ones ruled out by category and this one is a list of four ids. Whoever
    // empties this slot next is widening the `because` or arguing the
    // three-anchor shape, and both are decisions about the game's map.
    authored: ['chance-and-events'],
    anchors: ['central-limit-theorem', 'transformations-of-variables', 'law-of-large-numbers'],
    because: 'Order courts price every sentence in money owed to the offended party and the state, and the Scales run a seasonal raid whose return nobody can promise. Both are expected value, and the swamp is where somebody is always computing one.',
  },
  {
    id: 'borova', name: 'Borova', epithet: 'The Winged Court',
    km: 2300, area: 'topology', xy: { x: 0.362, y: 0.310 },
    anchors: ['connectedness', 'closure-and-interior', 'quotient-and-product-spaces'],
    because: 'A principality system: oligarchs over "a patchwork quilt of distinct sub regions loosely bound by national law that enforces a semblance of a common court". Neighbourhoods, what is glued to what, and which properties survive the stretching.',
  },
  {
    id: 'gal-garad', name: 'Gal-garad', epithet: 'The Crucible of the Sun',
    km: 2450, area: 'statistics', xy: { x: 0.366, y: 0.373 },
    // The first authored subject in the uncertainty half of the atlas, claimed
    // here because `data-summaries`' one concept was promoted out of this
    // region's own area. `armatureProblems` requires every authored subject to
    // be claimed exactly once, so a new ontology that appeared nowhere in this
    // table would fail loudly — which is the one check this table has that the
    // game's copy does not.
    //
    // NO ANCHOR SLOT EMPTIED, which is why this comment is three lines where
    // Krull's and Druuvruke's are forty. An anchor must be a node of `area`, so
    // a promotion normally vacates one and the refill is a judgement; none of
    // the three below is `descriptive-statistics`, and all three are still
    // nodes here. The region anchors on the inferential end of the subject and
    // the concept that left is the descriptive one, so its character is
    // untouched — which also means the `because` below still reads correctly: a
    // guild arbitrator weighing economic impact is inferring from aggregates,
    // and summarising a list is the step before that argument starts.
    authored: ['data-summaries'],
    anchors: ['hypothesis-testing', 'linear-regression', 'sampling-and-bias'],
    because: 'Guild arbitrators settle disputes by weighing "economic impact, social precedent, and martial necessity" — a million people whose justice is an inference from aggregates, with all the bias that implies.',
  },
  {
    id: 'burdervruke', name: 'Burdervruke', epithet: 'The Chambered Mountain',
    km: 3000, area: 'discrete-mathematics', xy: { x: 0.688, y: 0.224 },
    //
    // AN ANCHOR SLOT WAS VACATED HERE AND REFILLED, which is the case the
    // statistics region three entries up got to say it had avoided. The
    // thirty-fifth promotion took `propositional-logic` out of
    // `discrete-mathematics` and into the `statements-and-connectives`
    // subject. An anchor must be a node of `area` — `armatureProblems` builds
    // its membership set from `subjectId`, and an authored concept's
    // `subjectId` is its SUBJECT — so the id stopped resolving and the region
    // had to be re-decided rather than merely re-typed.
    //
    // Dropping to two anchors was the wrong repair, because `because` below is
    // three clauses and they are the three anchors in order: "who counts" is
    // the counting, "who may sit with whom" is the graphs, and "what follows
    // from what" is the logic. Deleting the third would have left a sentence
    // promising something the table no longer points at.
    //
    // `proof-techniques` is the refill, and it is the best match for that
    // clause rather than the nearest unused id. It is the node that now sits
    // where the departing one did in the area's order — two steps up, behind
    // `quantifiers` — and its content is literally what follows from what:
    // direct, contrapositive, contradiction and cases, four shapes of argument
    // each suited to a shape of statement. `quantifiers` was the other
    // candidate and is the closer node, and it loses because its subject is
    // the SCOPE of a claim rather than the inference from one, which is a
    // worse fit for a mountain whose offices decide eligibility.
    //
    // THAT CHOICE PAID FOR THE NEXT PROMOTION, which is worth recording
    // because it was not why it was made. The thirty-sixth promotion took
    // `quantifiers` — the candidate rejected here — so had the refill gone the
    // other way this slot would have emptied a second time one run later and
    // the region would have been re-decided twice. Preferring the better match
    // to the nearer one bought exactly one run.
    //
    // AND THEN THE SAME SLOT EMPTIED AGAIN, because the thirty-seventh
    // promotion took `proof-techniques` itself, into a fourteenth subject. So
    // the refill above was right about fit and was not durable, and the lesson
    // the thirty-fifth promotion drew from it — prefer fit to proximity — is
    // true and incomplete. What it missed is that fit and PROMOTABILITY are
    // different questions: `proof-techniques` had a single prerequisite, that
    // prerequisite was the node promoted immediately before it, and a node one
    // step above the last departure is the likeliest next departure there is.
    //
    // `formal-logic-and-incompleteness` IS THE SECOND REFILL, AND IT IS CHOSEN
    // ON BOTH QUESTIONS AT ONCE.
    //
    // On fit it is better than what it replaces, not merely adequate. The third
    // clause of `because` is "what follows from what", and that node is axioms,
    // derivation and models — what follows from what as a formal relation
    // inside a stated calculus, up to the statement that any adequate system
    // has truths it cannot prove. A mountain that runs on offices and
    // eligibility rules is a rule book before it is four styles of argument,
    // and ontology-proof.ts hands this reading over explicitly: it writes
    // formal derivation out of its own subject and names this node as where it
    // lives.
    //
    // On durability it is safe by construction rather than by luck. Its `needs`
    // are `computability-and-complexity` and `quantifiers`, and the first of
    // those is unwritten and stands behind `graph-algorithms`, so this node
    // cannot become a ready candidate until at least two promotions have landed
    // elsewhere in this area. An anchor that cannot be promoted soon is the
    // property to select for, and neither of the two previous refills was
    // checked against it.
    //
    // Dropping to two anchors is still the wrong repair, for the reason stated
    // above: `because` is three clauses and they are the three anchors in
    // order. "Who counts" is the counting, "who may sit with whom" is the
    // graphs, and "what follows from what" is now the formal systems.
    //
    // The region claims the authored subjects of this area, which it did not
    // before the thirty-fifth promotion and now does FIVE times.
    // `armatureProblems` checks that every shipped subject is claimed exactly
    // once, so a new one that nobody claims holds real material appearing
    // nowhere on the map — and the claim belongs to the region holding the
    // area the concept was promoted OUT of, which is this one. All three logic
    // and proof subjects came out of `discrete-mathematics`, and so did
    // `sets-and-membership`, which the thirty-eighth promotion added, and
    // `counting-and-arrangements`, which the forty-fourth added.
    //
    // THE FOURTH AND FIFTH ENTRIES ARE THE ONES A CONSOLIDATION WOULD NOT
    // ABSORB, and that is worth one line here because the sentence this comment
    // used to end with is now only true of three fifths of the list. The
    // consolidation ontology-proof.ts leaves open — one REASONING subject in
    // place of several — would make this list shorter rather than moving an
    // entry elsewhere, and it would shorten it to THREE rather than to one:
    // ontology-sets.ts argues that its subject is about an OBJECT where the
    // first three are about arguments, and the counting subject is about a
    // NUMBER reached from the structure of a choice, which is a third kind of
    // claim again. A merge wide enough to take either would be a merge of
    // everything in the build that mentions a proof.
    //
    // The slot count was unchanged by the thirty-eighth promotion. `sets` was
    // never an anchor — the three were `counting-principles`, `graphs` and
    // `formal-logic-and-incompleteness` — so for the first time since the
    // thirty-fifth, a departure from this area cost this region nothing but an
    // `authored` entry.
    //
    // THE FORTY-FOURTH PROMOTION ENDED THAT, AND IT COST BOTH AT ONCE: a fifth
    // `authored` entry AND a refill, which is the first departure from this area
    // to need the two together. `counting-principles` was authored into
    // `counting-and-arrangements`, so it is no longer a node of
    // `discrete-mathematics` — and `armatureProblems` builds its anchor check
    // from `conceptIdsByArea`, so leaving it named here would report "anchors on
    // counting-principles, which is not in discrete-mathematics" rather than
    // failing silently. That is the one check this table has that says so
    // loudly, and it is the reason an emptied slot is a visible cost rather than
    // a quiet one.
    //
    // THE REFILL IS `generating-functions`, AND IT WAS CHOSEN ON THE REGION'S
    // MEANING FIRST AND PROMOTABILITY SECOND. The `because` below names three
    // things — who counts, who may sit with whom, what follows from what — and
    // the three anchors are one each, so the emptied slot is the COUNTING slot
    // specifically and a graph or logic node would not refill it. Of the
    // counting nodes left, `combinatorial-identities` is the wrong choice for
    // exactly the reason the thirty-eighth promotion gave: this promotion makes
    // it READY — it needs `counting-principles`, now authored, and
    // `mathematical-induction`, authored in `functions-and-inverses` — so
    // anchoring on it would empty this slot a seventh time at the next
    // promotion. `recurrence-relations` still waits on `geometric-sequences`,
    // which is one unwritten node, and `generating-functions` waits on
    // `recurrence-relations` and `power-series`, which is two layers of
    // unwritten in two different areas. The furthest-from-promotable counting
    // node is the one that keeps the slot still, and it is also honestly a
    // landmark: encoding a sequence as coefficients so that counting becomes
    // algebra is the deepest thing this area's counting layer does.
    //
    // A FACTOR THAT ONLY EVER ADDS WORK TO ONE SIDE OF A CHOICE, which
    // ontology-sets.ts said belongs after the real ones and which this promotion
    // consulted in that order and then paid. `sample-spaces`, the other
    // unrefused candidate, is not an anchor anywhere, so it would have cost this
    // file nothing. It lost on dependents, four to two, and the anchor cost was
    // not allowed to overturn that — recorded here so the next run does not read
    // the refill as evidence that the pick was wrong.
    // A SIXTH ENTRY AT THE FIFTY-EIGHTH, AND IT COST THE ANCHORS NOTHING —
    // the second departure from this area to be free that way, after the
    // thirty-eighth. `relations` went to `relations-and-orders`, an eighteenth
    // subject, and it was not one of the three anchors, so this region pays an
    // `authored` entry and nothing else. Recorded because the forty-fourth's
    // note above says an emptied slot is a visible cost; an UNemptied one is
    // invisible, and a reader comparing the list length to the anchor list
    // would otherwise go looking for a refill that never happened.
    //
    // THE CONSOLIDATION NOTE ABOVE STILL SHORTENS THIS TO THREE RATHER THAN
    // FOUR. One REASONING subject in place of the first three is the change
    // ontology-proof.ts leaves open; this entry is no more absorbable by it
    // than the sets or counting ones, and for a reason adjacent to the sets
    // argument rather than identical to it. ontology-sets.ts says its subject
    // is about an OBJECT where the first three are about arguments; this
    // subject is about what an object CARRIES — a partition and an arrangement
    // are structures on a set, not sets — which is a fourth kind of claim. So
    // the list is now six and a wide merge would leave it at three.
    //
    // THE SEVENTH DEPARTURE EMPTIED THE SLOT A SEVENTH TIME AND COST THE LIST
    // NOTHING, which is the exact inverse of the sixth and the first time the
    // two halves have come apart in that direction. The fifty-ninth promotion
    // authored `graphs` into `relations-and-orders` — a subject this region
    // ALREADY claims, so `authored` stays at six — and `graphs` was the middle
    // anchor, so a refill is owed. Six departures from here have now cost a
    // refill or an `authored` entry; this is the first to cost only the refill.
    //
    // THE EMPTIED SLOT IS THE GRAPHS SLOT SPECIFICALLY, for the arithmetic the
    // forty-fourth wrote down: `because` is three clauses and the three anchors
    // are one each, so "who may sit with whom" has to be refilled by a graph
    // node and a counting or logic node would not do it. The graph nodes left
    // are `trees`, `graph-colouring-planarity` and `graph-algorithms`.
    //
    // ON FIT, `graph-colouring-planarity` IS THE CLOSEST AND IT LOSES, and that
    // is the thirty-seventh promotion's lesson applied rather than cited. A
    // chromatic number IS who may sit with whom — the seating plan where no two
    // in conflict share a table — and it is READY as of this same promotion,
    // along with `trees`. Both are one step above the departure, which that note
    // identifies as the likeliest next departure there is, so anchoring on
    // either would empty this slot again at the next promotion out of here. The
    // thirty-fifth preferred fit to proximity and bought one run; the
    // thirty-seventh found out why that was not enough. Preferring the durable
    // node is what those two notes add up to.
    //
    // `graph-algorithms` IS THE REFILL, AND THE FIT IS REAL RATHER THAN
    // TOLERATED. It needed `trees`, unwritten at the time, so it could not
    // become a candidate until another promotion landed in this area — the
    // property the forty-fourth selected for and the only one of the three that
    // had it. And the `because` has a second half the anchors have never been
    // read against: "the Migration and Visa Office decides who may enter at
    // all". Whether a place can be reached from another IS traversal, which is
    // this node's first content, and a shortest path through a mountain of
    // offices is the rest of it. So the clause is served by reachability where
    // the departing node served it by adjacency, which is the same office
    // asking the same question one step further on.
    //
    // THE EIGHTH DEPARTURE SPENT THAT DURABILITY ONE PROMOTION LATER AND THE
    // ANCHOR WAS LEFT ALONE ANYWAY. The sixtieth promotion authored `trees`
    // into the same subject, so `graph-algorithms` is now READY and the single
    // property it was chosen for is gone. Two tenses above are in the past for
    // that reason and the fit argument is not: reachability still serves the
    // visa clause, and nothing about the choice has been shown wrong.
    //
    // THIS IS THE TENTH TURNOVER, AND THE NOTE BELOW SAYS WHAT TO DO AT IT —
    // re-read the region's `area` and `because` together rather than patch the
    // anchor list again. That is a judgement about what this region IS, so the
    // sixtieth recorded the cost and changed nothing: `authored` stays at six,
    // the anchor stays `graph-algorithms`, and the durability criterion is
    // marked spent rather than quietly re-applied to a different node.
    //
    // WHOEVER PROMOTES OUT OF `discrete-mathematics` NEXT INHERITS THE CHOICE
    // AND CANNOT DEFER IT AGAIN, because the three graph nodes are now
    // `graph-algorithms` and `graph-colouring-planarity`, both ready, plus
    // whatever sits above them — so no durable graph node exists to prefer. The
    // honest options are to accept a slot that turns over every promotion, to
    // let the graphs clause be served by a node of another area, or to re-read
    // the `because`. The first is what the thirty-fifth and thirty-seventh both
    // did and both regretted; the third is what this note has now asked for
    // twice.
    authored: [
      'statements-and-connectives', 'predicates-and-quantifiers', 'methods-of-proof',
      'sets-and-membership', 'counting-and-arrangements', 'relations-and-orders',
    ],
    anchors: ['generating-functions', 'graph-algorithms', 'formal-logic-and-incompleteness'],
    because: 'Eligibility for the Great Chamber requires tier-three professional commendation and a certificate of physical condition; the Migration and Visa Office decides who may enter at all. A mountain that runs on rules about who counts, who may sit with whom, and what follows from what.',
  },
  {
    id: 'malean', name: 'Malean', epithet: 'The Sheltered Gate',
    km: 3000, area: 'limits-and-continuity', xy: { x: 0.240, y: 0.372 },
    anchors: ['limit-of-a-function', 'one-sided-limits', 'intermediate-value-theorem'],
    because: 'An island gate at the mouth of the Sea of Troubles, where a cleric oversees the landowners\' assembly to keep proceedings "reasonable". Everything about the place is approaching a boundary without crossing it.',
  },
  {
    id: 'taiga', name: 'Taiga', epithet: 'the cloistered archive',
    km: 3200, area: 'real-analysis', xy: { x: 0.790, y: 0.262 },
    anchors: ['epsilon-delta', 'supremum-and-completeness', 'cauchy-sequences'],
    because: 'A junta-ruled archive on an island, whose economy is "limited mostly by design as unnecessary complexity and foreign dependence is seen as undesirable". Real analysis is the area where the standard of proof is the content rather than a tax on it — the one subject Taiga would consider worth the austerity.',
  },
  {
    id: 'tellgrad', name: 'Tellgrad', epithet: 'The Rising Chorus',
    km: 3700, area: 'abstract-algebra', xy: { x: 0.781, y: 0.409 },
    // The seventy-fourth promotion authored `binary-operations` into
    // `operations-and-axioms`, the first material ever written in this area, and
    // `armatureProblems` requires every authored subject to be claimed by
    // exactly one region — so founding a subject without touching this file
    // fails loudly, which is the good kind of failure and is why that check
    // exists. This region's `area` is where the concept came from, so the claim
    // belongs here and there was nothing to weigh.
    //
    // NO SLOT EMPTIED, unlike the fourteenth through sixteenth promotions out of
    // Druuvruke: the departing node was none of the three anchors below, so
    // there was no refill to argue.
    //
    // BUT A DURABILITY WAS SPENT, which is the shape the seventy-first and
    // seventy-second recorded without a slot emptying. `groups`' only `needs` is
    // the concept just authored, so it is READY now and was not before. The
    // argument above Hasspab — that no anchor can be durable while sitting one
    // step above authored material, because a durable node's gate is the area's
    // own cheapest next filing — has therefore arrived here, and it arrives with
    // the first anchor rather than the third. Fourteen nodes is nine clear of
    // the stub floor, so unlike the three areas sitting ON it this region cannot
    // borrow the floor's accidental durability either.
    //
    // THE SEVENTY-FIFTH SPENT IT ONE PROMOTION LATER AND THE SLOT HAD TO BE
    // REFILLED — the first refill this region has ever owed. It authored `groups`
    // into the SAME subject, so `authored` is unchanged at one, which is the
    // seventh departure's shape from Burdervruke: a departure costing the refill
    // and nothing else. The cost was forced rather than weighed, an anchor being
    // required to be a node of `area`; what had to be argued is which node.
    //
    // THE SLOT IS THE STRUCTURE SLOT SPECIFICALLY, by the forty-fourth's
    // arithmetic: `because` ends in three clauses and the three anchors are one
    // each, so `groups` served "structure", `subgroups-and-cosets` serves
    // "nesting" and `group-homomorphisms` serves "what is preserved when you map
    // one hierarchy onto another". A refill has to name a structure.
    //
    // ON FIT, `rings` IS THE CLOSEST AND IT LOSES, which is the thirty-seventh's
    // lesson applied for the third time rather than cited. "Two operations
    // instead of one, which admits the integers, polynomials and matrices as the
    // same kind of object" is a structure outright, and it is READY as of this
    // same promotion — one step above the departure, which that note calls the
    // likeliest next departure there is. Anchoring there would empty this slot
    // again at the next promotion out of here, which is what the thirty-fifth and
    // thirty-seventh each did and each regretted.
    //
    // `fields` IS THE REFILL AND THE FIT IS BETTER THAN TOLERATED, which is the
    // condition the fifty-ninth set for preferring durability. It needs
    // `ideals-and-quotient-rings`, which needs `rings`, so it is at least two
    // promotions out of this area from being a candidate — and no later anchor
    // can borrow that, since both of the other two slots hold nodes one step
    // above authored material now. The fit: its `is` reads "Every nonzero element
    // invertible", and THE INVERSE DEMAND FAILING IS WHAT BOTH DEPARTED CONCEPTS
    // LEAVE OPEN. `binary-operations` ends on an operation whose identity stands
    // while its inverses go; `groups` finds multiplication on the integers
    // meeting every demand but that one, for all but two of infinitely many
    // members. A field is where the demand finally holds for everything but zero.
    // So the structure clause is served by the structure that closes the thread
    // the two departures opened, where `groups` served it by opening the thread.
    //
    // WHAT THE NEXT RUN OUT OF HERE INHERITS, said plainly because this region
    // has no history to read and the one above has too much. Both arrivals of
    // this promotion are nodes of this area, and ONE OF THEM IS THE SECOND
    // ANCHOR: `subgroups-and-cosets` is ready now. So the next departure from
    // here empties the nesting slot unless it takes `rings`, and the nesting
    // clause can only be refilled from this area's own nodes — `quotient-groups`
    // and `group-actions` are the candidates and both sit behind
    // `group-homomorphisms`, the third anchor. Two slots deep in a chain of
    // anchors is the shape the tenth-turnover note above says to re-read a
    // `because` at rather than patch again; this region is at its first turnover,
    // so the note is a warning here and not yet an instruction.
    // THE SEVENTY-SIXTH SPENT THE NESTING SLOT EXACTLY AS THE PARAGRAPH ABOVE
    // SAID IT WOULD, one promotion later. `subgroups-and-cosets` went into the
    // same subject, so `authored` is unchanged at one for the second time, and
    // the refill was forced rather than weighed — an anchor is required to be a
    // node of `area`. This region's second turnover.
    //
    // THE SLOT IS THE NESTING SLOT, by the forty-fourth's arithmetic again, and
    // the candidates are the two this region's previous note named:
    // `quotient-groups` and `group-actions`, both behind `group-homomorphisms`.
    //
    // `quotient-groups` IS THE REFILL AND THE FIT IS THE BETTER OF THE TWO, not
    // merely the nearer. "When the cosets form a group themselves" is nesting
    // stated outright — a level of structure made out of the blocks the departed
    // concept cut, which is the same office asking the same question one step
    // further on, the shape Burdervruke's seventh-departure refill was chosen on.
    // `group-actions` is more durable, being a step further back, and it is about
    // a group acting on something ELSE; orbits and stabilisers are a group's
    // effect outward, where this clause is about what sits within. Durability
    // loses to a real fit here because the gap is one promotion, not several.
    //
    // AND THE DURABILITY IS THIN, WHICH IS SAID RATHER THAN HIDDEN.
    // `quotient-groups` needs `group-homomorphisms`, which is the THIRD anchor
    // and is ready as of this promotion — so one departure from here can make the
    // refill ready, and a second would empty two slots at once. That is worse
    // than the fifty-ninth's standard and there is no node that meets it: every
    // remaining node of this area is behind one of the two anchors, so no choice
    // of refill can sit clear of them both.
    //
    // SO THE NEXT RUN OUT OF HERE INHERITS THE INSTRUCTION AND NOT THE WARNING.
    // The tenth-turnover note above Burdervruke says that two slots deep in a
    // chain of anchors is where a region's `area` and `because` get re-read
    // together rather than patched again. The seventy-fifth called that a warning
    // here because this region was at its first turnover; it is at its second
    // now, and both of the other two slots hold nodes one step above authored
    // material. That is the condition, met. It is a judgement about what this
    // region IS, so this promotion records the cost and changes nothing else —
    // the `because` is untouched and the durability criterion is marked thin
    // rather than quietly redefined to fit the only candidate left.
    //
    // THE SEVENTY-SEVENTH SPENT THE THIRD SLOT, which the paragraph above said
    // was one departure from being spendable. `group-homomorphisms` went into the
    // same subject, so `authored` is unchanged at one for the THIRD time, and the
    // refill was again forced rather than weighed. This region's third turnover
    // in three promotions.
    //
    // THE SLOT IS THE MAPPING SLOT — "what is preserved when you map one
    // hierarchy onto another" — and that is the clause the departed anchor served
    // most directly of the three, a homomorphism being that sentence with the
    // word group in it. Two nodes of this area can serve it: `galois-theory`,
    // whose CORRESPONDENCE matches subfields of an extension to subgroups of a
    // group, and `representation-theory`, which maps a group onto matrices.
    //
    // `galois-theory` IS THE REFILL AND IT IS THE FIRST REFILL THIS REGION HAS
    // MADE ON DURABILITY RATHER THAN DESPITE IT. The fit is the better of the two
    // on the clause's own words: a correspondence between two HIERARCHIES is what
    // Galois is, where a representation maps a group onto something that is not a
    // hierarchy at all. And the durability is genuine rather than thin for the
    // first time in three turnovers — it sits behind `field-extensions`,
    // `polynomial-rings`, `fields`, `ideals-and-quotient-rings` and `rings`, so
    // no single promotion can make it ready and several would have to land in a
    // particular order to threaten the slot. The two previous refills were one
    // step above material and said so; this one is five.
    //
    // SO THE INSTRUCTION THE SEVENTY-SIXTH LEFT IS DISCHARGED WITHOUT THE `area`
    // OR THE `because` BEING TOUCHED, and the reason is worth recording because
    // the previous note expected otherwise. It said no node of this area could
    // sit clear of the two live anchors, which was measured when `fields` and
    // `quotient-groups` held two slots and every candidate stood behind one of
    // them. That is still literally true — `galois-theory` needs
    // `quotient-groups` — but "behind an anchor" and "one step above material"
    // are different conditions, and the tenth-turnover note is about the second.
    // A node five layers up is not made ready by the promotion that frees its
    // anchor. So the condition that called for a person is no longer met, and
    // the honest move is to say which measurement changed rather than to re-read
    // a `because` that is still accurate.
    //
    // THE SEVENTY-EIGHTH SPENT THE SECOND SLOT, and this region has now turned
    // over FOUR times in four promotions — every one of its three anchors once,
    // plus the nesting slot twice. `quotient-groups` went into the same subject,
    // so `authored` is unchanged at one for the fourth time, and the refill was
    // forced rather than weighed: an anchor is required to be a node of `area`.
    //
    // THE SLOT IS THE NESTING SLOT AGAIN, by the forty-fourth's arithmetic —
    // `because` ends in three clauses and the three anchors are one each, so
    // `fields` serves "structure", the departed node served "nesting" and
    // `galois-theory` serves "what is preserved when you map one hierarchy onto
    // another". A refill has to name a nesting.
    //
    // `ideals-and-quotient-rings` IS THE REFILL AND THE FIT IS THE DEPARTED
    // ANCHOR'S OWN SENTENCE ONE OPERATION FURTHER ON. Its `is` reads "The ring
    // analogue of a normal subgroup, and modular arithmetic as the first example
    // of a quotient" — which is nesting stated outright, and stated in the very
    // words of the thing that just left. That is the shape Burdervruke's
    // seventh-departure refill was chosen on: the same office asking the same
    // question one step further out.
    //
    // `group-actions` LOSES AGAIN, AND ON THE SEVENTY-SIXTH'S OWN GROUND rather
    // than on a fresh argument. That promotion weighed these two for this same
    // slot and preferred the departed node because a group ACTING is its effect
    // OUTWARD — orbits and stabilisers are what a group does to something else —
    // where this clause is about what sits within. Nothing about that has
    // changed, and `group-actions` is now READY as of this promotion, so
    // anchoring there would empty this slot a fifth time at the next departure.
    // The fit argument and the durability argument point the same way for once.
    //
    // AND THE DURABILITY IS THE STRONGEST THIS REGION HAS EVER HAD, which is
    // worth being precise about because the previous three refills were all
    // described in durability terms and two of them were thin. This node needs
    // `rings` and `modular-arithmetic`; the second is authored, and the first is
    // READY — so on the usual measure this would be one promotion from spent,
    // which is exactly the thin case. It is not, and the reason is not a
    // measurement: the SAME ruling of 2026-12-05 that released
    // `quotient-groups` DECLINED to overturn the ring layering clause, fixed
    // `operations-and-axioms`' boundary at ONE OPERATION, and deferred a
    // twenty-first subject until a SECOND two-operation node comes ready. So
    // `rings` cannot be promoted by any authoring run at all — it needs a
    // person to found a subject — and this anchor sits behind it. A refusal a
    // promotion may not lift is a stronger brake than five layers of unwritten
    // material.
    //
    // THE COUPLING THAT BUYS, SAID RATHER THAN HIDDEN, because it is the one
    // thing a successor could undo by accident. ALL THREE of this region's
    // anchors now stand behind `rings`: this node directly, `fields` through
    // this node, and `galois-theory` through `field-extensions`,
    // `polynomial-rings` and `fields`. So the single ruling that founds the
    // twenty-first subject puts all three slots in play at once, where today no
    // promotion can touch any of them. That concentration is not an oversight —
    // the ruling named it itself, observing that keeping `rings` refused is
    // precisely what makes these slots durable — but it means the region's whole
    // anchor list is one human decision wide, and whoever makes that decision
    // should expect to refill three slots rather than one.
    //
    // SO THE TENTH-TURNOVER INSTRUCTION IS NOT TRIGGERED, and the reason is the
    // seventy-seventh's distinction rather than a new one. That note asks for a
    // region's `area` and `because` to be re-read together when the anchors are
    // two slots deep in a chain of ANCHORS and each is one step above material.
    // Here no anchor is one step above material and none can be made ready by a
    // promotion, so the condition is not met. The `because` is untouched, its
    // three clauses are each still served, and the cost is recorded rather than
    // the region redefined to suit the only candidate left.
    // THE EIGHTY-FIRST FOUNDED THE TWENTY-FIRST SUBJECT, SO `authored` IS TWO
    // FOR THE FIRST TIME IN THIS REGION. `armatureProblems` requires every
    // authored subject to be claimed by exactly one region, so a founding that
    // skipped this file would be a hard red — the good kind of failure, and the
    // reason the check exists. `rings-and-fields` is appended rather than
    // substituted: this region's `area` is where the departing node came from,
    // both subjects hold material written out of `abstract-algebra`, and a
    // region may claim more than one.
    //
    // THE RULING ARRIVED AND THE PARAGRAPH ABOVE WAS RIGHT ABOUT WHAT IT WOULD
    // COST — in direction, and wrong about the timing of the first instalment.
    // It said all three anchors stand behind `rings`, so the single human
    // decision founding the twenty-first subject puts all three slots in play at
    // once, and whoever made it should expect to refill three slots rather than
    // one. The decision was made on 2026-12-10. NO SLOT EMPTIED: `rings` was
    // never an anchor — it was weighed for one at the seventy-fifth and lost on
    // exactly the ground that it would be the next thing promoted out of here,
    // which is what has now happened — so there is nothing to refill and the
    // `because` is untouched.
    //
    // BUT THE FIRST DURABILITY IS ALREADY SPENT, AND IMMEDIATELY RATHER THAN
    // EVENTUALLY. `ideals-and-quotient-rings` needs `rings` and
    // `modular-arithmetic`; the second has been authored since the eightieth,
    // and the first is authored by this promotion — so that anchor is READY now
    // and was not an hour ago. The nesting-slot argument above Hasspab therefore
    // applies to this region a second time: no anchor is durable while sitting
    // one step above authored material, because a durable node's gate is the
    // area's own cheapest next filing. Seven nodes is two clear of the stub
    // floor, so this region still cannot borrow the floor's accidental
    // durability.
    //
    // WHAT THE NEXT RUN OUT OF HERE INHERITS. `ideals-and-quotient-rings` is the
    // area's cheapest next filing and it is an anchor, so the next departure
    // from here almost certainly DOES empty a slot — the nesting one — and the
    // refill has to come from this area's own remaining nodes. The candidates
    // behind it are `unique-factorisation-domains` and `fields`, and `fields` is
    // already the structure slot, so a refill would have to argue
    // `unique-factorisation-domains` or re-read the `because`. That is two slots
    // deep in a chain of ANCHORS with one of them one step above material, which
    // is the tenth-turnover condition the seventy-seventh set — so unlike the
    // note above, where the condition was explicitly NOT met, the next run out
    // of this area should expect to re-read `area` and `because` together rather
    // than patch a third time. This region is at its second turnover.
    //
    // THE EIGHTY-SECOND SPENT THE NESTING SLOT EXACTLY AS THE PARAGRAPH ABOVE
    // SAID IT WOULD, one promotion later and for the second time in this
    // region's history. `ideals-and-quotient-rings` went into `rings-and-fields`,
    // so `authored` is unchanged at two, and the refill was forced rather than
    // weighed — an anchor is required to be a node of `area`. This region's
    // third turnover, and its second of the nesting slot.
    //
    // THE SLOT IS THE NESTING SLOT, by the forty-fourth's arithmetic: `because`
    // ends in three clauses and the three anchors are one each, so `fields`
    // serves "structure", the departed node served "nesting" and `galois-theory`
    // serves "what is preserved when you map one hierarchy onto another". A
    // refill has to name a nesting.
    //
    // THE PARAGRAPH ABOVE NAMED TWO CANDIDATES AND BOTH ARE THE WRONG ONES,
    // because it looked only at the nodes standing directly BEHIND the departing
    // anchor. An anchor has to be a node of `area` and nothing more, so the
    // candidate set is this area's remaining six, not the two that happened to
    // depend on the node that left. Taking the clause seriously over all six:
    // `unique-factorisation-domains` is "where unique factorisation survives and
    // where it fails", a CLASSIFICATION; `polynomial-rings` is irreducibility
    // playing the role of primality, an ANALOGY; `representation-theory` maps a
    // group onto matrices, which is the third clause and is held. None of those
    // three is a nesting at all.
    //
    // `field-extensions` IS THE REFILL AND IT IS THE ONLY NESTING LEFT ON THE
    // AREA. "Building a bigger field by adjoining a root, and measuring the
    // result as a vector space over the smaller one" is one object sitting
    // inside another with a NUMBER saying how far apart they are — nesting
    // stated outright, and the degree measuring it is more than the departed
    // anchor offered, a quotient having no such index. It is also the only
    // remaining node whose `is` describes two objects at different levels at
    // all, so this is a fit established by exhausting the alternatives rather
    // than by preferring one.
    //
    // AND THE DURABILITY IS THREE PROMOTIONS, WHICH IS THE BEST THIS REGION HAS
    // HAD SINCE `galois-theory`. It needs `polynomial-rings` and
    // `basis-and-dimension`; the second is authored, and the first needs
    // `fields` and `polynomial-division`. So the chain from written material is
    // `fields`, then `polynomial-rings`, then this — three departures from this
    // area before the slot can empty again, and no single promotion can make it
    // ready.
    //
    // BUT THE SAME PROMOTION THINNED THE STRUCTURE SLOT TO ONE, AND THAT IS THE
    // REAL COST RATHER THAN THE REFILL. `fields`' only `needs` is the node that
    // just left, so it is READY now and was not an hour ago. The argument above
    // Hasspab — no anchor is durable while sitting one step above authored
    // material, because a durable node's gate is the area's own cheapest next
    // filing — therefore applies to this region for the THIRD time, and this
    // time it arrives at a slot the promotion did not empty. A departure can
    // spend one slot and thin another in the same move when the node it takes is
    // another anchor's sole prerequisite, which is a shape none of the previous
    // turnovers had.
    //
    // THE THREE ANCHORS NOW LIE ON ONE CHAIN, IN ORDER, which is new and is the
    // thing a successor most needs. `fields` → `polynomial-rings` →
    // `field-extensions` → `galois-theory`: the structure anchor gates the
    // nesting anchor gates the mapping anchor, with one unanchored node between
    // each pair. Every earlier anchor list here had members on separate
    // branches. The consequence is that the slots can only be spent in that
    // order and the region has a predictable three-promotion life — the next
    // departure from this area empties structure, the one after that cannot
    // reach nesting until `polynomial-rings` has gone, and mapping is last. That
    // is a stronger guarantee than any individual durability figure, and it is
    // also a single point of failure: one run promoting straight down the chain
    // turns over all three.
    //
    // SO THE TENTH-TURNOVER INSTRUCTION IS DISCHARGED RATHER THAN DEFERRED, and
    // the outcome is that `area` and `because` both stand. Re-read together, as
    // the seventy-seventh's note asks: `area` is `abstract-algebra`, and all
    // three anchors are nodes of it, which is the only thing `armatureProblems`
    // demands and the only thing that could have gone stale. The area is at SIX
    // nodes with NINE departures, territory fifteen, so it is ten clear of the
    // stub floor and in no danger of the merge question that made the Runeforger
    // note's version of this instruction urgent — every AREAS-wide floor site
    // now reads territory. And `because` ends in three clauses that are each
    // still served by a node of this area, by the paragraphs above. Nothing is
    // redefined to suit the only candidate left, because for once there were
    // five candidates and one of them fitted.
    //
    // THE EIGHTY-THIRD SPENT THE STRUCTURE SLOT ONE PROMOTION AFTER THE
    // PARAGRAPH ABOVE PREDICTED IT, which is the fourth turnover in this region
    // and the first of this slot. `fields` went into `rings-and-fields`, so
    // `authored` is unchanged at two for the second promotion running, and the
    // refill was again forced rather than weighed — an anchor must be a node of
    // `area`, and this one is no longer one.
    //
    // THE CLAUSE THAT CAME FREE IS "STRUCTURE", NOT NESTING, so the ranking the
    // paragraph above did is not reusable and this is fresh work rather than a
    // contradiction of it. That ranking asked which remaining node is a NESTING
    // and answered `field-extensions`; the question now is which is a STRUCTURE.
    // The three nodes not already holding a slot are
    // `unique-factorisation-domains`, `polynomial-rings` and
    // `representation-theory`, the last of which serves the mapping clause
    // `galois-theory` holds and is excluded for that reason alone.
    //
    // `unique-factorisation-domains` IS THE REFILL, AND THE TEST IS THE ONE THE
    // DEPARTING ANCHOR ITSELF PASSED. `fields`' `is` was "every nonzero element
    // invertible" — a demand the WHOLE object either meets or fails, which is
    // what makes a node a statement about structure rather than about an
    // example. "Where unique factorisation survives and where it fails" is the
    // same shape: a property a ring has or lacks, with the classes it sorts
    // rings into — Euclidean, principal-ideal, unique-factorisation — being
    // exactly the hierarchy of internal composition the `because` asks for.
    // `polynomial-rings` fails that test and fails it on its own wording:
    // "polynomials over a field as a Euclidean domain, with irreducibility
    // playing the role of primality" is a claim about ONE ring and an analogy
    // between two, which is why the paragraph above called it an analogy when it
    // was ranking for nesting. The fit is established by the departing anchor's
    // own criterion rather than by exhausting the alternatives, which is a
    // stronger argument than the last refill had.
    //
    // THE DURABILITY IS ZERO AND THERE WAS NO CANDIDATE WITH ANY, which is the
    // cost and has to be said plainly. `unique-factorisation-domains` needs
    // `ideals-and-quotient-rings` and `prime-factorisation`, both authored, so
    // it is READY now; and the same promotion made `polynomial-rings` ready too,
    // its `fields` having just been authored and `polynomial-division` already
    // being written. So every node of this area that is not already an anchor is
    // ready, and whichever had been chosen the slot could empty at the very next
    // promotion out of here. The argument above Hasspab — no anchor is durable
    // while sitting one step above authored material — applies to this region for
    // the fourth time and now applies to it STRUCTURALLY: the area has five
    // nodes, three of them anchors, and the two that are not are both ready.
    //
    // AND THE ONE-CHAIN GUARANTEE THE PARAGRAPH ABOVE ESTABLISHED LASTED EXACTLY
    // ONE PROMOTION, which is worth recording because it was offered as stronger
    // than any durability figure. That note found all three anchors lying on one
    // prerequisite chain in order — `fields` → `polynomial-rings` →
    // `field-extensions` → `galois-theory` — and concluded the slots could only
    // be spent in that order. The chain is now broken at its base: the new
    // structure anchor is not on it, `unique-factorisation-domains` depending on
    // the authored layer and on `prime-factorisation` rather than on anything
    // between here and `galois-theory`. The reason is not that the note was
    // wrong but that it generalised from the one slot it was filling: a refill
    // has to serve the clause that came free, and the clause that came free was
    // not the one the chain had a node for. The surviving half of the guarantee
    // is real and narrower — `field-extensions` still gates `galois-theory` and
    // `polynomial-rings` still gates both, so the nesting and mapping slots
    // retain their order and their two-promotion and three-promotion cover.
    // The structure slot is simply outside that ordering now, and the
    // consequence is that this region can lose structure and nesting in either
    // order rather than in one.
    //
    // `area` AND `because` BOTH STAND, re-read together as the seventy-seventh's
    // instruction requires. `area` is `abstract-algebra` and all three anchors
    // are nodes of it, which is the only thing `armatureProblems` demands.
    // `because` ends in three clauses and each is served by a node of this area
    // by the paragraphs above. The area is at FIVE nodes with TEN departures,
    // territory fifteen, so it is ten clear of the stub floor every AREAS-wide
    // site now reads — but the node count is now AT the old literal, and
    // atlas-structures.ts records in terms that this is the last departure from
    // here free of the merge question. That is where a successor should look
    // first, not here.
    //
    // `polynomial-rings` LEFT ON 2026-12-26 AND EMPTIED NO SLOT, never having been
    // an anchor. It did spend the nesting slot's cover: it was the last unwritten
    // prerequisite of `field-extensions`, which is now READY. So two of the three
    // anchors can be taken at the next promotion, and only `galois-theory` still
    // waits on another. The five nodes above are eight since the merge.
    //
    // `field-extensions` LEFT ON 2026-12-28 AND EMPTIED THE NESTING SLOT, and
    // the refill was forced. Four of the area's seven nodes are Hasspab's through
    // its `areaShare`, which leaves this region three, and two of them were already
    // anchors. The third is `representation-theory`.
    //
    // IT DOES NOT SERVE NESTING, SO THE CLAUSES MOVED ROUND. It realises a group as
    // matrices, which is the mapping clause. `galois-theory` held that one and
    // takes nesting instead: its `is` is a correspondence between subfields and
    // subgroups, one nested family set against another. So `because` stands.
    //
    // THERE IS NO SPARE NODE LEFT. `galois-theory` became ready with this move and
    // `unique-factorisation-domains` already was, so the next promotion of either
    // empties a slot this region cannot refill. It would have to go to two anchors,
    // or take a node back from Hasspab. `representation-theory` is ready too, but a
    // person refused it a home in `rings-and-fields`, so it is the one anchor here
    // that no promotion can take until that is revisited.
    authored: ['operations-and-axioms', 'rings-and-fields'],
    anchors: ['unique-factorisation-domains', 'galois-theory', 'representation-theory'],
    because: 'The Choir rules by the collective respect of the other kulns, and Morrenian philosophy holds a society together through "local cohesion and understood hierarchical responsibilities". Structure, nesting, and what is preserved when you map one hierarchy onto another.',
  },
  {
    id: 'durvolk', name: 'Durvolk', epithet: 'Shelter of The Faithful',
    km: 4300, area: 'differential-calculus', xy: { x: 0.870, y: 0.422 },
    anchors: ['derivative-definition', 'related-rates', 'linear-approximation'],
    because: 'The Durvolk school\'s entire specialty is "small tweaks to flora and fauna" for agriculture and industry — a college of derivatives. It is also the port of departure for circumnavigation, which makes the first serious rate of change the thing you learn before you leave.',
  },
  {
    id: 'qing-men', name: 'Qing-men', epithet: 'Bastion of the deep mist',
    km: 5100, area: 'integral-calculus', xy: { x: 0.838, y: 0.527 },
    anchors: ['definite-integral', 'riemann-sums', 'integration-applications'],
    because: 'The most populous city on Armat, run by ministries for taxation, grain, garrisons and copies of every legal record, bordering valleys under "a perpetual fog that makes routing a nightmare". When you cannot see the whole, you total up the parts you can.',
  },
  {
    id: 'alun', name: 'Alun', epithet: 'Port of the Rolling Hills',
    km: 5300, area: 'multivariable-calculus', xy: { x: 0.365, y: 0.682 },
    anchors: ['gradient-and-directional', 'partial-derivatives', 'multivariable-optimisation'],
    because: 'Rolling hills between a river delta and a peninsula, worked by a Resettlement Office deciding where people should go and a Storm Line Company deciding how to get there. A surface, and the steepest way off it.',
  },
  {
    id: 'kalkreath-mountains', name: 'Kalkreath Mountains', epithet: 'The Shattered Horde',
    km: 5500, area: 'sequences-and-series', xy: { x: 0.250, y: 0.513 },
    anchors: ['sequence-convergence', 'infinite-series', 'convergence-tests'],
    because: 'Zook\'s Moon Coven shattered between his two daughters, the male sorcerers went back to their clans, and what is left is called The Five. A region defined by repeated splitting, where the only real question is whether the pieces add up to anything.',
  },
  {
    id: 'kalvent', name: 'Kalvent', epithet: 'City Along the Storm\'s Edge',
    km: 5500, area: 'differential-equations', xy: { x: 0.228, y: 0.443 },
    anchors: ['what-an-ode-is', 'direction-fields', 'systems-of-odes'],
    because: 'A city on the edge of a storm belt, defended by the Storm Guard and supplied by the Mountain Road Guild. The weather here is a system whose next state follows from its current one, which is the only honest definition of the subject.',
  },
  {
    id: 'schalfrend', name: 'Schalfrend', epithet: 'The Frosted Lens',
    km: 6200, area: 'functions', xy: { x: 0.249, y: 0.197 },
    authored: ['exponents-and-logarithms', 'functions-and-inverses'],
    anchors: ['graphs-of-functions', 'transformations-of-graphs', 'parametric-and-implicit'],
    because: 'The Schalfrend School builds a customized beast to a client\'s specification and raises it in the Outer Cradle: a specification goes in, one creature comes out, and no two orders from one spec. A lens, and a map from input to output.',
  },
  {
    id: 'chu-kau', name: 'Chu-kau', epithet: 'The Isle Of Snakes',
    km: 6200, role: 'broker', xy: { x: 0.859, y: 0.584 },
    because: 'The Weighing House is "nominally a collection of banks" whose real business appears "once the decimal places start shifting farther to the right", and the Traveling Eye guild sells what it learns abroad to whoever pays. Chu-kau teaches nothing of its own — it trades in what the other regions know.',
  },
  {
    id: 'nadda-zalan', name: 'Nadda-zalan', epithet: 'The Frozen Jungle',
    km: 6600, role: 'frontier', xy: { x: 0.261, y: 0.682 },
    because: 'Fifteen thousand people, five thousand of them at a rear camp inside the southern storm belt, and no formal conflict management at all. This is where the atlas runs out: the concepts nothing is written for live here. Nobody in Nadda-zalan can teach you the mathematics of Nadda-zalan, which is the point of going.',
  },
  {
    id: 'hemgrad-and-hemlith', name: 'Hemgrad and Hemlith', epithet: 'The Sundered Isles',
    km: 7500, area: 'complex-analysis', xy: { x: 0.047, y: 0.369 },
    anchors: ['holomorphic-functions', 'contour-integration', 'analytic-continuation'],
    because: 'A sundered pair in the far western ocean, where the Illuminates kept working after their master and their city were destroyed, and the Printing House and the Accords argue over what the record says. A conjugate pair, and the art of continuing a function past the place it was defined.',
  },
]

/**
 * The rings, inward to outward.
 *
 * Boundaries sit at the natural gaps in the distance table rather than at
 * round numbers, so no city lands just the wrong side of a line. The result is
 * lopsided — eight regions on the Rim against two in the Outer Spheres — and
 * that is left alone, because the rings describe where Armat's cities actually
 * are. Evening them out would mean moving a city. So each `is` describes the
 * ring's centre of gravity and not every member of it.
 */
export const RINGS: { id: string; name: string; upTo: number; is: string }[] = [
  { id: 'core', name: 'The Core', upTo: 2000, is: 'The rules, and the shapes and numbers they are about.' },
  { id: 'near', name: 'The Near Spheres', upTo: 3200, is: 'Structure: what holds together, what counts, what can be proved.' },
  { id: 'outer', name: 'The Outer Spheres', upTo: 4300, is: 'Change, and the structures that describe it.' },
  { id: 'rim', name: 'The Rim', upTo: Infinity, is: 'Mostly analysis, plus the far isles and the two places that teach nothing.' },
]

export function ringOf(km: number): string {
  return (RINGS.find(r => km <= r.upTo) ?? RINGS[RINGS.length - 1]).id
}

export interface PlacedRegion extends Region {
  role: RegionRole
  ring: string
  areaName: string | null
}

/**
 * Every region, inward to outward, with its area resolved against `AREAS`.
 *
 * Ties broken by name so the order is stable: Kalvent and Kalkreath are both
 * at 5500 km, and an order that fell through to the literal's would reshuffle
 * on any edit above them.
 */
export function regions(): PlacedRegion[] {
  const named = new Map(AREAS.map(a => [a.id, a.name]))
  return [...REGIONS]
    .sort((a, b) => a.km - b.km || a.name.localeCompare(b.name))
    .map(r => ({
      ...r,
      role: r.role ?? 'teaching',
      ring: ringOf(r.km),
      areaName: r.area ? named.get(r.area) ?? null : null,
    }))
}

/** By id, name or epithet, case- and punctuation-insensitively. */
export function regionBy(key: string): PlacedRegion | null {
  const want = String(key ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '')
  if (!want) return null
  const all = regions()
  return all.find(r => r.id.replace(/[^a-z0-9]+/g, '') === want)
    ?? all.find(r => r.name.toLowerCase().replace(/[^a-z0-9]+/g, '') === want)
    ?? all.find(r => r.epithet.toLowerCase().replace(/[^a-z0-9]+/g, '') === want)
    ?? null
}

export function regionForArea(areaId: string): PlacedRegion | null {
  return regions().find(r => r.area === areaId && !r.areaShare) ?? null
}

/**
 * Which region a concept stands in, by the subject it belongs to.
 *
 * The bridge that turns the map from a thing you read into a board you play
 * on. A traversal's position is a concept id; a concept carries a `subjectId`;
 * and a subject is either one of the mapped areas or one of the
 * authored ones — both of which this table already places. So "where am I"
 * becomes a pin, and a route through the graph becomes a route across a world.
 *
 * Both partitions are checked, in that order, because a subject id is drawn
 * from one namespace or the other and never both. `armatureProblems` is what
 * guarantees the second lookup can succeed at all: it fails if any authored
 * subject belongs to no region, so a concept whose subject ships cannot land
 * nowhere.
 */
export function regionForConcept(subjectId: string, conceptId?: string): PlacedRegion | null {
  const all = regions()
  return all.find(r => r.area === subjectId && !!conceptId && !!r.areaShare?.includes(conceptId))
    ?? all.find(r => (r.area === subjectId && !r.areaShare)
      || (r.authored ?? []).includes(subjectId))
    ?? null
}

/**
 * Regions a journey outward has already passed.
 *
 * Geography, NOT prerequisites — see the file header. Strictly inward, so two
 * cities at the same distance are neighbours rather than one gating the other.
 * Use it to decide where to go next, never whether somebody is ready.
 */
export function inwardOf(key: string): PlacedRegion[] {
  const r = regionBy(key)
  return r ? regions().filter(o => o.km < r.km) : []
}

export interface RegionCoverage {
  region: PlacedRegion
  /** Concepts here: the mapped area's, plus any authored subjects' it holds. */
  concepts: number
  /** Those with material written — `teachable` in `atlasCoverage`. */
  written: number
  /** The authored subject ids counted in, for the panel to name. */
  authored: string[]
}

/**
 * How much of each region's mathematics is actually written.
 *
 * The reason the map earns its place on /learn rather than being decoration:
 * it turns `atlasCoverage().byArea` into terrain. A region you can go to and
 * find almost nothing is a true and useful thing to see at a glance.
 *
 * It sums BOTH partitions — the mapped area and whatever authored subjects the
 * region holds — because counting only the area would report zero everywhere.
 * Every mapped node is unwritten by construction, so an area-only reading
 * shades the whole world "nothing written" and shows a picture of the empty
 * half of mathematics. See the `authored` field.
 *
 * The two regions with no area report zeroes, which is not a gap in the data:
 * Chu-kau has no mathematics of its own to count, and Nadda-zalan's entire
 * meaning is that nothing is written there.
 */
export function regionCoverage(coverage: AtlasCoverage): RegionCoverage[] {
  const bySubject = new Map(coverage.byArea.map(a => [a.id, a]))
  // Live nodes each share takes out of its area, all unwritten by construction.
  const liveIds = new Map(AREAS.map(a => [a.id, new Set(a.nodes.map(n => n.id))]))
  const shareOf = (r: Region) =>
    (r.areaShare ?? []).filter(id => liveIds.get(r.area ?? '')?.has(id)).length
  return regions().map(region => {
    const taken = region.areaShare
      ? 0
      : REGIONS.filter(r => r.areaShare && r.area === region.area)
        .reduce((n, r) => n + shareOf(r), 0)
    const parts = [region.areaShare ? undefined : region.area, ...(region.authored ?? [])]
      .filter((id): id is string => !!id)
      .map(id => bySubject.get(id))
      .filter((row): row is NonNullable<typeof row> => !!row)
    return {
      region,
      concepts: parts.reduce((n, row) => n + row.concepts, 0) + shareOf(region) - taken,
      written: parts.reduce((n, row) => n + row.teachable, 0),
      authored: region.authored ?? [],
    }
  })
}

/**
 * Structural faults, in the same shape and for the same reason as
 * `atlasProblems` — a list of strings, empty when the document is sound.
 *
 * This is what makes the live import worth having over the game's snapshot. A
 * region naming an area that no longer exists, or anchoring on a concept that
 * was renamed out from under it, is caught here by a test rather than
 * discovered by a learner clicking a pin into an empty panel.
 */
export function armatureProblems(
  conceptIdsByArea: Map<string, Set<string>>,
  /**
   * Every authored subject id (`ONTOLOGIES.map(o => o.subject.id)`).
   *
   * Passed in rather than imported so this file does not depend on
   * ontology.ts — and so the check is against whatever the caller considers
   * shipped. Omit it and the authored-subject checks are skipped, which is
   * the only way to use this without them.
   */
  authoredSubjectIds?: Set<string>,
): string[] {
  const problems: string[] = []
  const areaIds = new Set(AREAS.map(a => a.id))
  const seenArea = new Map<string, string>()
  const seenId = new Set<string>()
  const seenAuthored = new Map<string, string>()
  const seenShare = new Map<string, string>()

  for (const r of REGIONS) {
    if (seenId.has(r.id)) problems.push(`duplicate region id: ${r.id}`)
    seenId.add(r.id)

    for (const subject of r.authored ?? []) {
      if (authoredSubjectIds && !authoredSubjectIds.has(subject)) {
        problems.push(`${r.name} claims authored subject "${subject}", which is not shipped`)
      }
      const already = seenAuthored.get(subject)
      if (already) {
        problems.push(`authored subject "${subject}" is claimed by both ${already} and ${r.name}`)
      }
      seenAuthored.set(subject, r.name)
    }

    if (!r.area) {
      if (!r.role) problems.push(`${r.name} has no area and no role saying why`)
      if (r.anchors?.length) problems.push(`${r.name} has no area but names anchors`)
      if (r.authored?.length) problems.push(`${r.name} has no area but holds authored subjects`)
      continue
    }
    if (!areaIds.has(r.area)) {
      problems.push(`${r.name} names area "${r.area}", which is not in AREAS`)
      continue
    }
    if (r.areaShare) {
      const area = AREAS.find(a => a.id === r.area)
      const known = new Set([...(area?.nodes.map(n => n.id) ?? []), ...(area?.departed ?? [])])
      for (const id of r.areaShare) {
        if (!known.has(id)) problems.push(`${r.name} holds a share of "${id}", which was never in ${r.area}`)
        const other = seenShare.get(id)
        if (other) problems.push(`"${id}" is shared to both ${other} and ${r.name}`)
        seenShare.set(id, r.name)
      }
      for (const anchor of r.anchors ?? []) {
        if (!r.areaShare.includes(anchor)) {
          problems.push(`${r.name} anchors on "${anchor}", which is outside its share of ${r.area}`)
        }
      }
    } else {
      const already = seenArea.get(r.area)
      if (already) problems.push(`area "${r.area}" is claimed by both ${already} and ${r.name}`)
      seenArea.set(r.area, r.name)
    }

    // Three anchors, or every live node the region holds when it holds fewer.
    const elsewhere = new Set(REGIONS.filter(o => o !== r && o.area === r.area).flatMap(o => o.areaShare ?? []))
    const holds = (AREAS.find(a => a.id === r.area)?.nodes ?? [])
      .filter(n => (r.areaShare ? r.areaShare.includes(n.id) : !elsewhere.has(n.id))).length
    const owed = Math.min(3, holds)
    if ((r.anchors ?? []).length !== owed) {
      problems.push(`${r.name} names ${(r.anchors ?? []).length} anchors and should name ${owed}: it holds ${holds} unwritten concepts`)
    }

    const inArea = conceptIdsByArea.get(r.area) ?? new Set<string>()
    for (const anchor of r.anchors ?? []) {
      if (!inArea.has(anchor)) {
        problems.push(`${r.name} anchors on "${anchor}", which is not in ${r.area}`)
      }
    }
  }

  for (const id of areaIds) {
    if (!seenArea.has(id)) problems.push(`area "${id}" has no region — it cannot be reached on the map`)
  }
  /* The check that matters most, because its failure is silent and its cost is
     the whole feature: an authored subject nobody claimed holds real written
     material that would appear nowhere on the map, and the map would go on
     reporting coverage as though it did not exist. */
  for (const id of authoredSubjectIds ?? []) {
    if (!seenAuthored.has(id)) {
      problems.push(`authored subject "${id}" belongs to no region — its material is off the map`)
    }
  }
  return problems
}
