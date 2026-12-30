import { notFound } from 'next/navigation'
import ArcadeFrame from '@/components/games/ArcadeFrame'
import { HOSTED_GAMES, gameBySlug } from '@/lib/games/registry'

export const dynamicParams = false
export const generateStaticParams = () => HOSTED_GAMES.map(g => ({ slug: g.slug }))
export function generateMetadata({ params }: { params: { slug: string } }) {
  return { title: gameBySlug(params.slug)?.name ?? 'Math games', robots: { index: false } }
}

/** A hosted game, with the player's saves brought in from their account first. */
export default function OpenGamePage({ params }: { params: { slug: string } }) {
  const game = gameBySlug(params.slug)
  if (!game) notFound()
  return <ArcadeFrame slug={game.slug} name={game.name} />
}
