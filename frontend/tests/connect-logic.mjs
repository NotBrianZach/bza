#!/usr/bin/env node
/**
 * The meeting-point solvers.
 *
 * ── WHY THESE ARE WORTH TESTING AND MOST GEOMETRY IS NOT ──────────────────
 *
 * Every function in lib/connect/geometry.ts returns a plausible-looking
 * latitude and longitude for any input whatsoever. A sign error, a degrees-
 * for-radians mix-up, a solver that has not converged and one that has — all
 * of them produce a point on the map, and a point on the map looks like an
 * answer. There is no crash to notice and no obviously wrong output to catch
 * by eye, which is the exact profile of a bug that ships.
 *
 * So the assertions below are about PROPERTIES that must hold rather than
 * about particular coordinates: the total-travel answer must have the least
 * total travel, the worst-case answer must have the shortest worst case, and
 * each must beat the other at its own objective. Those are checkable without
 * anybody knowing where the point ought to be, and they fail loudly for every
 * one of the mistakes above.
 *
 * Run: node tests/connect-logic.mjs      (from frontend/)
 */

import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const FRONTEND = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')

/*
 * Compiled whole, with no slice and no markers, because the module imports
 * nothing at all. That is the design and it is worth noticing if it ever
 * stops being true: the day a solver needs a store, this build breaks and the
 * right question is why arithmetic over a list of coordinates grew a
 * dependency. Same arrangement as lib/librarian/page.ts.
 */
function build(name, deps = []) {
  const outDir = mkdtempSync(join(tmpdir(), 'connect-logic-'))
  const file = join(outDir, `${name}.ts`)
  for (const n of [name, ...deps]) {
    writeFileSync(join(outDir, `${n}.ts`), readFileSync(join(FRONTEND, 'lib', 'connect', `${n}.ts`), 'utf8'))
  }
  const tsc = join(FRONTEND, 'node_modules', 'typescript', 'bin', 'tsc')
  try {
    execFileSync(process.execPath, [
      tsc, file, '--outDir', outDir, '--module', 'commonjs',
      '--target', 'es2020', '--moduleResolution', 'node', '--esModuleInterop', '--skipLibCheck',
    ], { cwd: FRONTEND, stdio: 'pipe' })
  } catch (e) {
    const out = `${e.stdout ?? ''}${e.stderr ?? ''}`
    if (out.trim()) { console.error(out.trim()); process.exit(1) }
  }
  return createRequire(import.meta.url)(join(outDir, `${name}.js`))
}

const {
  distanceKm, lonNear, centroid, geometricMedian, minimaxCenter,
  summarise, meetingOptions, splitGroup,
} = build('geometry')

let failures = 0
function check(name, cond, detail) {
  if (cond) { console.log(`  ok   ${name}`); return }
  failures++
  console.log(`  FAIL ${name}${detail ? `\n       ${detail}` : ''}`)
}

const person = (id, lat, lon, weight) => ({ id, label: id, lat, lon, ...(weight ? { weight } : {}) })
const totalTo = (pt, people) => people.reduce((s, p) => s + distanceKm(pt, p), 0)
const maxTo = (pt, people) => Math.max(...people.map(p => distanceKm(pt, p)))

// ───────────────────────────────────────────────────────────────────────────
console.log('\ndistance')
// ───────────────────────────────────────────────────────────────────────────

/* London to Paris is about 344 km. A degrees-for-radians error is off by a
   factor of 57 and a radius mistake by a factor of 1.6, so one known pair
   pins the units down completely. */
{
  const d = distanceKm({ lat: 51.5074, lon: -0.1278 }, { lat: 48.8566, lon: 2.3522 })
  check('London→Paris is ~344 km', Math.abs(d - 344) < 8, `got ${d.toFixed(1)}`)
}
check('a point is zero from itself', distanceKm({ lat: 10, lon: 20 }, { lat: 10, lon: 20 }) === 0)
{
  /* The antimeridian. Two points a degree apart either side of the date line
     are ~110 km apart, not	 most of the way round the planet. */
  const d = distanceKm({ lat: 0, lon: 179.5 }, { lat: 0, lon: -179.5 })
  check('across the date line is a short hop, not half the globe',
    Math.abs(d - 111) < 5, `got ${d.toFixed(1)} km`)
}

check('a longitude is drawn on the near side of the date line',
  lonNear(-179, 179) === 181 && lonNear(179, -179) === -181 && lonNear(-0.1, 2.3) === -0.1)

// ───────────────────────────────────────────────────────────────────────────
console.log('\nthe centroid is computed on a sphere, not on a pair of numbers')
// ───────────────────────────────────────────────────────────────────────────

{
  /*
   * THE BUG THIS EXISTS TO PREVENT. Averaging longitude as a plain number puts
   * two people in Fiji in the Gulf of Guinea — (179 + -179) / 2 = 0. It is
   * invisible until the first group that straddles the line, and then it is
   * absurd rather than subtly wrong.
   */
  const fiji = [person('a', -17.7, 179.0), person('b', -17.7, -179.0)]
  const c = centroid(fiji)
  check('two people either side of the date line meet between them',
    Math.abs(Math.abs(c.lon) - 180) < 0.5,
    `got lon ${c.lon.toFixed(3)} — a naive mean would say ~0`)
  check('and not in the wrong hemisphere', distanceKm(c, fiji[0]) < 120,
    `${distanceKm(c, fiji[0]).toFixed(0)} km from the first person`)
}
{
  const c = centroid([person('a', 0, 0), person('b', 0, 10)])
  check('a simple pair still averages the obvious way', Math.abs(c.lon - 5) < 0.01 && Math.abs(c.lat) < 0.01,
    `got ${c.lat.toFixed(3)},${c.lon.toFixed(3)}`)
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\neach solver wins at its own objective')
// ───────────────────────────────────────────────────────────────────────────

/*
 * Four people clustered near London and one in Edinburgh — the arrangement
 * where the three answers visibly disagree, and the reason the UI shows all
 * three instead of picking one.
 */
const SPREAD = [
  person('ana', 51.5074, -0.1278),
  person('ben', 51.4545, -2.5879),
  person('cat', 52.4862, -1.8904),
  person('dan', 51.7520, -1.2577),
  person('eve', 55.9533, -3.1883),
]

{
  const median = geometricMedian(SPREAD)
  const mean = centroid(SPREAD)
  const centre = minimaxCenter(SPREAD)

  check('least-total beats the plain average on total travel',
    totalTo(median, SPREAD) <= totalTo(mean, SPREAD) + 1e-6,
    `median ${totalTo(median, SPREAD).toFixed(1)} vs mean ${totalTo(mean, SPREAD).toFixed(1)}`)
  check('least-total beats the worst-case answer on total travel',
    totalTo(median, SPREAD) <= totalTo(centre, SPREAD) + 1e-6,
    `median ${totalTo(median, SPREAD).toFixed(1)} vs centre ${totalTo(centre, SPREAD).toFixed(1)}`)
  check('worst-case beats least-total on the longest single journey',
    maxTo(centre, SPREAD) <= maxTo(median, SPREAD) + 1e-6,
    `centre ${maxTo(centre, SPREAD).toFixed(1)} vs median ${maxTo(median, SPREAD).toFixed(1)}`)
  check('worst-case beats the plain average on the longest single journey',
    maxTo(centre, SPREAD) <= maxTo(mean, SPREAD) + 1e-6,
    `centre ${maxTo(centre, SPREAD).toFixed(1)} vs mean ${maxTo(mean, SPREAD).toFixed(1)}`)

  /* The whole argument for showing more than one answer: they are different
     places, far enough apart to be different towns. */
  check('and they are genuinely different places',
    distanceKm(median, centre) > 20,
    `only ${distanceKm(median, centre).toFixed(1)} km apart — the choice would be moot`)
}

{
  /* Robustness, which is the practical reason to prefer the median: dragging
     one person much further away barely moves it, while the mean chases. */
  const far = [...SPREAD.slice(0, 4), person('eve', 60.0, -3.1883)]
  const medianShift = distanceKm(geometricMedian(SPREAD), geometricMedian(far))
  const meanShift = distanceKm(centroid(SPREAD), centroid(far))
  check('the median barely moves when one person moves a long way',
    medianShift < meanShift,
    `median moved ${medianShift.toFixed(1)} km, mean moved ${meanShift.toFixed(1)} km`)
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\nweights')
// ───────────────────────────────────────────────────────────────────────────

{
  const even = [person('a', 51.5, 0), person('b', 52.5, 0), person('c', 53.5, 0)]
  const heavy = [person('a', 51.5, 0, 5), person('b', 52.5, 0), person('c', 53.5, 0)]
  const before = geometricMedian(even)
  const after = geometricMedian(heavy)
  check('weighting somebody up pulls the meeting towards them',
    distanceKm(after, even[0]) < distanceKm(before, even[0]) - 0.5,
    `was ${distanceKm(before, even[0]).toFixed(1)} km away, now ${distanceKm(after, even[0]).toFixed(1)}`)
  check('the worst-case solver moves the same direction, not the opposite one',
    distanceKm(minimaxCenter(heavy), even[0]) < distanceKm(minimaxCenter(even), even[0]) - 0.5,
    'a sign error here would move it away — see the note on dividing vs multiplying')
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\ndegenerate groups')
// ───────────────────────────────────────────────────────────────────────────

{
  const solo = [person('a', 51.5, -0.12)]
  check('one person meets where they are',
    distanceKm(geometricMedian(solo), solo[0]) < 0.001 &&
    distanceKm(minimaxCenter(solo), solo[0]) < 0.001)
}
{
  const same = [person('a', 51.5, -0.12), person('b', 51.5, -0.12), person('c', 51.5, -0.12)]
  const m = geometricMedian(same)
  check('everybody at one address does not divide by zero',
    Number.isFinite(m.lat) && Number.isFinite(m.lon) && distanceKm(m, same[0]) < 0.01,
    `got ${JSON.stringify(m)}`)
}
for (const fn of [centroid, geometricMedian, minimaxCenter]) {
  let threw = false
  try { fn([]) } catch { threw = true }
  check(`${fn.name} refuses an empty group rather than inventing a point`, threw)
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\nsummaries and options')
// ───────────────────────────────────────────────────────────────────────────

{
  const s = summarise(geometricMedian(SPREAD), SPREAD, 'fairest-total')
  check('every person gets a journey', s.journeys.length === SPREAD.length)
  check('the total is the sum of them',
    Math.abs(s.totalKm - s.journeys.reduce((a, j) => a + j.km, 0)) < 1e-6)
  check('the spread is longest minus shortest',
    Math.abs(s.spreadKm - (Math.max(...s.journeys.map(j => j.km)) - Math.min(...s.journeys.map(j => j.km)))) < 1e-6)
  const opts = meetingOptions(SPREAD)
  check('all three options are offered', Object.keys(opts).length === 3)
  check('each option is labelled with the criterion it answers',
    opts.centroid.criterion === 'centroid' &&
    opts['fairest-total'].criterion === 'fairest-total' &&
    opts['fairest-worst'].criterion === 'fairest-worst')
}

// ───────────────────────────────────────────────────────────────────────────
console.log('\nsplitting a group that should not meet in one place')
// ───────────────────────────────────────────────────────────────────────────

{
  /* Three in London, three in Glasgow. One meeting is a bad meeting. */
  const TWO_CITIES = [
    person('a', 51.50, -0.12), person('b', 51.52, -0.10), person('c', 51.48, -0.15),
    person('x', 55.86, -4.25), person('y', 55.88, -4.23), person('z', 55.84, -4.27),
  ]
  const [g1, g2] = splitGroup(TWO_CITIES, 2)
  check('two clusters come back', !!g1 && !!g2)
  const sizes = [g1.members.length, g2.members.length].sort()
  check('split three and three', sizes[0] === 3 && sizes[1] === 3, `got ${sizes.join(' and ')}`)
  check('nobody is grouped with the other city',
    [g1, g2].every(g => new Set(g.members.map(m => (m.lat > 54 ? 'north' : 'south'))).size === 1))

  const oneTotal = summarise(geometricMedian(TWO_CITIES), TWO_CITIES, 'fairest-total').totalKm
  const splitTotal = g1.meeting.totalKm + g2.meeting.totalKm
  check('and two meetings cost far less travel than one',
    splitTotal < oneTotal / 10,
    `split ${splitTotal.toFixed(1)} km vs single ${oneTotal.toFixed(1)} km`)

  /* Deterministic: a planner that proposed a different split each time you
     looked would be impossible to discuss. */
  const again = splitGroup(TWO_CITIES, 2)
  check('the same group always splits the same way',
    JSON.stringify(again.map(c => c.members.map(m => m.id).sort())) ===
    JSON.stringify([g1, g2].map(c => c.members.map(m => m.id).sort())))

  check('asking for more groups than people gives one each',
    splitGroup(TWO_CITIES.slice(0, 2), 5).length === 2)
}

/* ── Place search ─────────────────────────────────────────────────────────── */
{
  const o = build('overpass', ['places'])
  const cafe = { type: 'node', id: 1, lat: 51.75, lon: -1.25, tags: { name: 'Bean', amenity: 'cafe' } }
  const good = JSON.stringify({ elements: [cafe] })
  const xml = '<?xml version="1.0"?><html>busy</html>'
  const real = globalThis.fetch
  let calls = []
  // answers[host substring] -> body text, or an Error to throw
  const stub = answers => {
    calls = []
    globalThis.fetch = async (url, init) => {
      calls.push({ url: String(url), init })
      const a = answers.find(([k]) => String(url).includes(k))?.[1] ?? xml
      if (a instanceof Error) throw a
      const { text, status } = typeof a === 'string' ? { text: a, status: 200 } : a
      return new Response(text, { status })
    }
  }
  const req = { lat: 51.75, lon: -1.25, radiusKm: 2, kinds: ['cafe'] }

  check('a kind that is not in the table is dropped, inherited names included',
    JSON.stringify(o.knownKinds(['toString', 'cafe', 'node["x"]'])) === '["cafe"]')
  check('the radius cannot exceed the cap', o.clampRadiusKm(500) === o.MAX_RADIUS_KM)
  check('an XML error page is a failure, not an empty town', o.readOverpassBody(xml) === null)
  check('a timed-out query is a failure, not an empty town',
    o.readOverpassBody(JSON.stringify({ elements: [], remark: 'runtime error: Query timed out' })) === null)
  check('a genuinely empty answer is an answer', o.readOverpassBody('{"elements":[]}')?.length === 0)
  check('duplicates and unnamed venues are dropped',
    o.toPlaces([cafe, { ...cafe, id: 2 }, { ...cafe, id: 3, tags: { amenity: 'cafe' } }]).length === 1)

  stub([['overpass-api.de', good]])
  const direct = await o.searchPlaces(req)
  check('the browser asks OpenStreetMap directly and our route is not called',
    direct[0]?.name === 'Bean' && direct[0]?.kind === 'cafe' && calls.length === 1)
  check('the direct request needs no CORS preflight',
    JSON.stringify(calls[0].init.headers) === '{"Content-Type":"application/x-www-form-urlencoded"}')

  stub([['overpass-api.de', new Error('blocked')], ['private.coffee', good]])
  check('a refusing mirror is passed over', (await o.searchPlaces(req)).length === 1 && calls.length === 2)

  stub([['/api/connect/places', JSON.stringify({ places: [{ name: 'Via server' }] })]])
  check('our route is the fallback when every mirror refuses',
    (await o.searchPlaces(req))[0]?.name === 'Via server' && calls.length === 4)

  stub([['/api/connect/places', { text: '{"error":"busy"}', status: 502 }]])
  const failed = await o.searchPlaces(req).catch(e => e.message)
  check('when everything fails it says so rather than reporting nothing nearby', failed === 'busy')
  globalThis.fetch = real
}

console.log(failures === 0 ? '\nall checks passed\n' : `\n${failures} check(s) failed\n`)
process.exit(failures === 0 ? 0 : 1)
