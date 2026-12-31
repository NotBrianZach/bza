import Link from 'next/link'
import GameConcepts from '@/components/games/GameConcepts'
import { gameBySlug, openHref } from '@/lib/games/registry'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Organum — mathematical instruments',
  description: 'Hear the effect of a shear, build Fourier tones, and arrange thirteen instruments in an editable score.',
}

const DEMOS = [
  ['glass-orchard', 'Glass Orchard', 'a prime carillon answered by a graph marimba'],
  ['if-then', 'If Then', 'a spinning resonator over logic pulses'],
  ['rule-after-dark', 'Rule After Dark', 'a tensor bass riff against cellular drums'],
  ['copper-current', 'Copper Current', 'syncopated bass and plucked figures'],
  ['winter-meridian', 'Winter Meridian', 'a slow bowed melody over reed chords'],
  ['odd-hours', 'Odd Hours', 'bells that count 3 + 3 + 2'],
]

export default function OrganumPage() {
  const game = gameBySlug('organum')!
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <main className="max-w-2xl mx-auto prose prose-gray dark:prose-invert">
        <Link href="/games">All math games</Link>
        <h1>{game.name}</h1>
        <p>{game.tagline}</p>
        <a href={openHref(game.slug)} className="inline-block rounded-xl bg-indigo-600 px-5 py-3 text-white no-underline">
          Play Organum
        </a>
        <h2>Start from a demo</h2>
        <ul>
          {DEMOS.map(([slug, name, about]) => (
            <li key={slug}><a href={`${openHref(game.slug)}#demo=${slug}`}>{name}</a>: {about}</li>
          ))}
        </ul>
        <h2>Make a song with your own keys</h2>
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet="/games/organum/play/compose.png" />
          <img src="/games/organum/play/compose.gif" width={640} height={400} loading="lazy" className="w-full rounded-xl"
            alt="A song being made: a sound is shaped and kept with Shift and a number, three of them are played into a loop, and a second instrument joins." />
        </picture>
        <ol>
          <li>Shape a sound by dragging the picture, or with the letter keys beside it.</li>
          <li>Press Shift + 1 to keep it on the 1 key. Change it, press Shift + 2, and so on.</li>
          <li>Press R and play your numbers. They become a loop.</li>
          <li>Press P, then a number, to pick another instrument and add to the loop.</li>
        </ol>
        <p>Share gives you a link with the whole song inside it.
          Whoever opens it can play it and change their own copy.</p>
        <h2>Hear a transformation</h2>
        <p>Press 2 for the Linear Organ. Hold O to shear the second axis.
          Listen to the voices separate while the determinant stays fixed.
          Hold U to bring the axes back.</p>
        <h2>Remix a score</h2>
        <p>Press H and choose Copper Current. Open the piano roll with the semicolon key.
          Select Fourier Loom, click a bass note and change its harmonics.
          Press Space to replay the loop. Recorded performances remain separate audio layers.</p>
        <p>Open Compositions inside the piano roll to save a version in this browser.
          Download an editable .organum file to move it between devices or sites.
          Use Tracks to export the mix as a WAV file.</p>
        <GameConcepts game={game} />
      </main>
    </div>
  )
}
