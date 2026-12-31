// A minute at either end and two minutes per connection, including recovery.
export type Pace = 'Easy' | 'Steady' | 'Brisk'
export type Avoid = 'None' | 'Arms' | 'Legs'
export type Setup = { minutes: 10 | 20 | 30; pace: Pace; chair: boolean; avoid: Avoid }
export type Movement = { title: string; cue: string; link: string; area: Exclude<Avoid, 'None'>; standing?: boolean }
export const moves: Movement[] = [
  { title: 'Echo taps', cue: 'Tap one palm with two fingers. Repeat the pattern on the other side.', link: 'Echo the rhythm', area: 'Arms' },
  { title: 'Heel pulse', cue: 'Keep your toes down and alternate small heel lifts with a pause every fourth beat.', link: 'Find the pause', area: 'Legs' },
  { title: 'Mirror lines', cue: 'Draw small matching curves with both hands, then reverse the direction.', link: 'Mirror a shape', area: 'Arms' },
  { title: 'Step and return', cue: 'Step a little to the side, bring the other foot in and return at your own pace.', link: 'Return to the beginning', area: 'Legs', standing: true },
  { title: 'Open and close', cue: 'Open your hands slowly and softly close them twice as quickly.', link: 'Change the tempo', area: 'Arms' },
  { title: 'Alternating taps', cue: 'Tap one foot slightly forward and back, then repeat with the other foot.', link: 'Trade phrases', area: 'Legs' },
  { title: 'Quiet march', cue: 'March in place with small steps. Alternate a few slow beats with quicker ones.', link: 'Contrast two speeds', area: 'Legs', standing: true },
  { title: 'Toe accents', cue: 'Keep both heels grounded. Lift the toes of one foot, then the other, then both.', link: 'Bring two voices together', area: 'Legs' },
]
export function choices(s: Setup) {
  return moves.filter(m => m.area !== s.avoid && !(s.chair && m.standing))
}
export function timing(s: Setup) {
  const work = { Easy: 40, Steady: 60, Brisk: 80 }[s.pace]
  return { rounds: (s.minutes - 2) / 2, work, rest: 120 - work }
}
export function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
}
export type Effort = 'Light' | 'Moderate' | 'Hard'
export type Done = { movement: Movement; seconds: number; effort: Effort }
export function summary(done: Done[]) {
  const seconds = done.reduce((sum, d) => sum + d.seconds, 0)
  const hard = done.some(d => d.effort === 'Hard')
  return { seconds, minutes: Math.floor(seconds / 60), next: hard ? 'Try Easy with longer rests next time.' : 'Repeat the same pace with a new connection.' }
}
export function cueCommand(text: string) {
  const command = text.trim().toLowerCase().replace(/[.!?]+$/, '')
  if (command === 'swap this' || command === 'swap movement') return 'swap'
  if (command === 'too hard') return 'easier'
  if (command === 'another round') return 'repeat'
  if (command === 'pause workout') return 'pause'
  if (command === 'resume workout') return 'resume'
  return null
}
