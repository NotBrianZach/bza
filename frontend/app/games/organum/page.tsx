import Link from 'next/link'
import GameConcepts from '@/components/games/GameConcepts'
import { gameBySlug, openHref } from '@/lib/games/registry'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Organum — mathematical instruments',
  description: 'Hear the effect of a shear, build Fourier tones, and arrange seven instruments in an editable score.',
}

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
