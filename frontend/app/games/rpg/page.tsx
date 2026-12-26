import RpgMode from '@/components/games/RpgMode'

/**
 * RPG mode — the journey across the atlas, as a game rather than a Learn tab.
 *
 * Unlike the other two entries under /games this is not a static bundle: it
 * keeps a journey on the server and needs a session to play. See `RPG_MODE` in
 * lib/games/registry.ts for why it is not a `HostedGame`.
 *
 * `/learn?tab=world` was its address until 2026-12-25 and still forwards here.
 */
export const metadata = {
  title: 'RPG mode — aireadalong',
  description:
    'Walk a world map of mathematics: twenty-one city states, each carrying one area, where the roads open on what you know.',
}

export default function RpgModePage() {
  return <RpgMode />
}
