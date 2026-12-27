import Link from 'next/link'
import { regions } from '@/lib/concepts/armature'
import { ONTOLOGIES } from '@/lib/concepts/ontology'
import { BACKGROUNDS, RACES } from '@/lib/concepts/rpg'
import { RPG_MODE } from '@/lib/games/registry'

/**
 * About RPG mode: the setting, the character sheet, the dice and the exercises.
 *
 * The other games explain themselves at `/games/<slug>` and are played one
 * segment deeper. This one is played at `/games/rpg`, so its page is `/about`.
 *
 * A SERVER COMPONENT, for the reason given in components/games/GameConcepts.tsx:
 * it reads the ontologies, and none of that should reach the browser.
 *
 * The peoples, trades and cities are read from the modules the game itself uses,
 * so they cannot drift from it. The rest is prose about lib/concepts/rpg.ts (the
 * dice), lib/concepts/narrate.ts (what the game master may do) and
 * app/api/learn/traverse (what opens a road). Change it with them.
 */
export const metadata = {
  title: 'About RPG mode — aireadalong',
  description:
    'How RPG mode works: the continent of Armat, making a character, tags and dice, fights, and the math problems along the way.',
}

const SUBJECT_NAME = new Map(ONTOLOGIES.map(o => [o.subject.id, o.subject.name]))

/**
 * The cities with problems written for them, nearest the centre first. They are
 * also the only ones a journey can reach: app/api/learn/traverse walks the
 * authored subjects and nothing else.
 */
const WORKING_CITIES = regions()
  .map(r => ({
    id: r.id,
    name: r.name,
    epithet: r.epithet,
    subjects: (r.authored ?? []).map(id => SUBJECT_NAME.get(id) ?? id),
  }))
  .filter(r => r.subjects.length > 0)

export default function AboutRpgModePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto prose prose-gray dark:prose-invert prose-sm">
        <Link href="/games" className="text-sm text-indigo-600 hover:underline no-underline">
          ← All games
        </Link>

        <h1 className="mt-6">RPG mode</h1>
        <p className="lead">{RPG_MODE.tagline}</p>
        <p>
          You make a character, land in a city, and type what you do. An AI game master answers.
          Dice settle anything that could go either way, and math problems come up as work the
          people around you need done. What you can solve decides how far you can travel.
        </p>

        <p>
          <Link
            href={RPG_MODE.href}
            className="inline-block rounded-lg bg-teal-700 px-5 py-3 font-semibold text-teal-50 no-underline hover:bg-teal-600"
          >
            Play RPG mode →
          </Link>
        </p>
        <p>You need to sign in to play. Anyone can look around the map.</p>

        <h2>The setting</h2>
        <p>
          The game takes place on Armat, the supercontinent of the tabletop setting Armat Sur. It is
          about 12,900 km across, with two inland seas and a hot interior, so most people live along
          the coasts or inside mountains. Magic is part of ordinary work: aether, a field that lies
          over the physical world, lets a mason melt bricks into a single wall or a healer close a
          wound.
        </p>
        <p>There are {regions().length} regions on the map, each with its own rulers and trades. A few of them:</p>
        <ul>
          <li>
            <strong>Ringed Mountains</strong>, near the centre, where the Golden Scribes are trained
            at the palace in the principles of the golden law.
          </li>
          <li>
            <strong>Krull</strong>, the Stalwart Machine, where the Runeforger guild makes shields and
            industrial equipment that conduct aether.
          </li>
          <li>
            <strong>Rubneb</strong>, the Veiled Swamp, where the courts price every sentence in money
            and the Scales run a seasonal raid whose return nobody can promise.
          </li>
          <li>
            <strong>Nadda-zalan</strong>, the Frozen Jungle, a frontier of fifteen thousand people
            on the edge of the known world. No road leads there yet.
          </li>
        </ul>

        <h2>Making a character</h2>
        <p>You make four choices, and you can change them later from the character sheet.</p>
        <ul>
          <li>
            <strong>Name.</strong> What the world calls you.
          </li>
          <li>
            <strong>People.</strong> This gives you tags that can count in a roll:
            <ul>
              {RACES.map(r => (
                <li key={r.id}>
                  {r.name}: {r.tags.map(t => t.name.toLowerCase()).join(', ')}
                </li>
              ))}
            </ul>
          </li>
          <li>
            <strong>Trade.</strong> {BACKGROUNDS.map(b => b.name).join(', ')}. It tells the game
            master who you are and gives no bonus of its own.
          </li>
          <li>
            <strong>One thing that is true of you.</strong> You write this one, such as “afraid of
            deep water”. It becomes a tag too, and it can hurt you as easily as help you.
          </li>
        </ul>
        <p>Every concept you reach on the map is also added to your sheet as a tag.</p>

        <h2>Dice</h2>
        <p>
          When the outcome of an action is uncertain, the game master names the tags that matter. Tags
          that help you are added and tags that oppose you are subtracted. The symbol after a tag shows
          its size:
        </p>
        <table>
          <thead>
            <tr><th>Tag</th><th>Adds or subtracts</th></tr>
          </thead>
          <tbody>
            <tr><td><code className="before:content-none after:content-none">#</code> trivial</td><td>1</td></tr>
            <tr><td><code className="before:content-none after:content-none">~</code> minor</td><td>d3</td></tr>
            <tr><td>no symbol, standard</td><td>d6</td></tr>
            <tr><td><code className="before:content-none after:content-none">+</code> major</td><td>d10</td></tr>
          </tbody>
        </table>
        <table>
          <thead>
            <tr><th>Total</th><th>Result</th></tr>
          </thead>
          <tbody>
            <tr><td>0 or less</td><td>It fails, and things are worse for having tried.</td></tr>
            <tr><td>1–3</td><td>It barely works: slower, louder, costlier or only in part.</td></tr>
            <tr><td>4–7</td><td>It works.</td></tr>
            <tr><td>8 or more</td><td>It works better than you intended.</td></tr>
          </tbody>
        </table>
        <p>
          The site rolls the dice, not the game master, and shows you every die.
        </p>

        <h2>Combat</h2>
        <p>
          Fights use the same tags and dice as everything else. There are no hit points and no turn
          order: you say what you try, and the roll settles it. Say a goblin slips under a
          guard&rsquo;s spear:
        </p>
        <p>
          <code className="before:content-none after:content-none">(Yielding anatomy) + (Fearless~) - (Trained guard+)</code>
          <br />
          d6 + d3 − d10, rolled as 5 + 2 − 4 = 3. The goblin barely gets past.
        </p>
        <p>
          Your surroundings, your people&rsquo;s tags and the thing you said was true of you can all
          count, so how you fight matters as much as how strong you are. Losing a fight changes the
          story. It never takes away anything you have reached on the map.
        </p>

        <h2>Exercises</h2>
        <p>
          The game master can ask for a piece of work when a scene needs a figure settled, or you can
          press <strong>Work</strong> to ask for one. The problem appears under the scene and you
          answer it there.
        </p>
        <ul>
          <li>
            Problems come from the same set as the <Link href="/learn">Practice page</Link>, chosen
            from the city&rsquo;s own mathematics to suit what you are ready for.
          </li>
          <li>
            A separate checker marks your answer. The game master never sees the problem or its
            solution; it only describes what happens next.
          </li>
          <li>
            If the checker can&rsquo;t settle an answer, it isn&rsquo;t counted against you.
          </li>
          <li>
            Some scenes set a deadline, such as three more pieces of work before the bell. Only correct
            answers count towards it.
          </li>
        </ul>
        <p>These are the places you can travel to so far, and what you can work on in each:</p>
        <ul>
          {WORKING_CITIES.map(c => (
            <li key={c.id}>
              <strong>{c.name}</strong>, {c.epithet}: {c.subjects.join(', ')}
            </li>
          ))}
        </ul>
        <p>
          You can read about the other places on the map, but no road leads to them until problems are
          written for them.
        </p>

        <h2>Travelling</h2>
        <p>
          You choose where to land first. After that, you set out by picking a concept you have already
          reached, and the map decides which road it opens. A road stays closed until you are strong
          enough in the concepts it depends on. When one is closed, the game tells you what is missing,
          and links to practice for it where there are problems to do. Dice and good arguments
          can&rsquo;t open a road.
        </p>

        <h2>What is saved</h2>
        <p>
          There are three saves, each with its own journey, character and story. Your journeys and
          your practice results are saved to your account, and practice counts in every save. Your character and the
          story so far are saved only in the browser you played in.
        </p>

        <hr />
        <ul>
          <li>
            <Link href={RPG_MODE.href}>Play RPG mode</Link>
          </li>
          <li>
            <Link href="/games">All math games</Link>
          </li>
        </ul>
      </div>
    </div>
  )
}
