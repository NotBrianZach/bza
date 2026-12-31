// node --experimental-strip-types --test tests/guided-workout.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { choices, clock, cueCommand, moves, summary, timing } from '../lib/exercise/guided.ts'
import { problem, weeks } from '../lib/exercise/log.ts'

test('duration includes both bookends and every recovery interval', () => {
  for (const minutes of [10, 20, 30]) for (const pace of ['Easy', 'Steady', 'Brisk']) {
    const { rounds, work, rest } = timing({ minutes, pace })
    assert.equal(120 + rounds * (work + rest), minutes * 60)
    assert.ok(rest > 0)
  }
  assert.equal(clock(80), '1:20')
})

test('all filters leave a swap and a performable movement', () => {
  for (const chair of [true, false]) for (const avoid of ['None', 'Arms', 'Legs']) {
    const options = choices({ chair, avoid })
    assert.ok(options.length >= 2)
    assert.ok(options.every(m => m.area !== avoid && !(chair && m.standing)))
    assert.ok(options.every(m => m.cue.length >= 12 && m.title && m.link))
  }
})

test('only exact workout commands consume the board microphone', () => {
  for (const [text, action] of [
    ['Swap this!', 'swap'], ['too hard', 'easier'], ['another round', 'repeat'],
    ['pause workout', 'pause'], ['resume workout', 'resume'], ['pause', null],
    ['play another round', null], ['next', null],
  ]) assert.equal(cueCommand(text), action)
})

test('log counts whole confirmed minutes only, including mixed paces', () => {
  assert.equal(summary([]).minutes, 0)
  const report = summary([40, 60].map(seconds => ({ movement: moves[0], seconds, effort: 'Hard' })))
  assert.equal(report.seconds, 100)
  assert.equal(report.minutes, 1)
  const day = '2026-12-31'
  const entry = { day, activity: 'Other', minutes: report.minutes, id: 'guided-test' }
  assert.equal(problem(entry, day), null)
  assert.equal(weeks([entry], day, 1)[0].minutes, 1)
})
