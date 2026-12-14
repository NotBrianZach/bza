import { NextRequest, NextResponse } from 'next/server'
import { prepareTurn } from './prepare'
import { interpretTurn } from './interpret'
import { resolveTurn } from './resolve'
import { commitTurn } from './persist'

export async function POST(req: NextRequest) {
  const move = await prepareTurn(req)
  if (move instanceof NextResponse) return move
  const reading = await interpretTurn(move)
  if (reading instanceof NextResponse) return reading
  const resolved = await resolveTurn(reading)
  if (resolved instanceof NextResponse) return resolved
  return commitTurn(resolved)
}
