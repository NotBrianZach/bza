import { NextRequest, NextResponse } from 'next/server'
import { getUserFromToken } from '@/lib/apiQuota'
import { composeAtlas } from '@/lib/concepts/atlas'
import { ONTOLOGIES } from '@/lib/concepts/ontology'
import { conceptById } from '@/lib/concepts/registry'
import { eraseJourney, listJourneys } from '@/lib/concepts/store'
import { traversalProgress } from '@/lib/concepts/traversal'
import { parseSave } from '@/lib/games/rpgSave'

/**
 * RPG mode's saved journeys, for its start screen.
 *
 * GET                  all three, empty ones included
 * DELETE ?save=2       erase one; practice results are not part of a save
 */
export const dynamic = 'force-dynamic'

/** The same graph the traverse and session routes walk. */
const ONTOLOGY = composeAtlas([], ONTOLOGIES)

const failed = (e: unknown, what: string) => NextResponse.json(
  { error: e instanceof Error ? e.message : what }, { status: 500 })

export async function GET(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
  try {
    const saves = (await listJourneys(userId)).map(({ save, world, updatedAt }) => {
      const { reached, total } = traversalProgress(ONTOLOGY, world)
      return {
        save,
        empty: world.route.length === 0,
        hereName: world.here ? conceptById(ONTOLOGY, world.here)?.name ?? world.here : null,
        reached,
        total,
        updatedAt,
      }
    })
    return NextResponse.json({ saves })
  } catch (e) {
    return failed(e, 'could not load the saves')
  }
}

export async function DELETE(req: NextRequest) {
  const userId = await getUserFromToken(req.headers.get('authorization'))
  if (!userId) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })
  // Required here: a missing number must not erase save 1.
  const raw = req.nextUrl.searchParams.get('save')
  const save = raw ? parseSave(raw) : null
  if (save === null) return NextResponse.json({ error: 'No such save' }, { status: 400 })
  try {
    await eraseJourney(userId, save)
    return NextResponse.json({ erased: save })
  } catch (e) {
    return failed(e, 'could not erase the save')
  }
}
