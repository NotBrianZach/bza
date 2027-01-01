// Offline install.
//
// ── WHY THIS IS SHORT ─────────────────────────────────────────────────────
//
// The game is already a static, self-contained bundle with no network
// dependency at runtime: no fetch but the ten MP3s, no API, state in
// localStorage. So nothing here has to reconcile a cache with a server — it only
// has to have the files when the network is gone.
//
// ── CACHE-FIRST, AND WHAT THAT COSTS ──────────────────────────────────────
//
// Cache-first is correct for a bundle whose files only change when a new version
// ships, and the cost is that a shipped fix does not reach an installed player
// until VERSION changes. So VERSION is the deploy step: bump it, and the old
// cache is deleted on the next activate. Getting that wrong is the one way this
// file can make the game worse than not having it, which is why it is the first
// thing in the file.
//
// ── THE MUSIC IS NOT PRECACHED ────────────────────────────────────────────
//
// The ten MP3s are 5.2 MB of the bundle's 7.8 MB. Precaching them would triple
// the install cost to make the soundtrack work on a plane, so they are cached on
// first play instead: whatever you have listened to is offline, and the rest
// falls back to silence rather than to an error. music.js already treats a failed
// load as "no track", so this needs no cooperation from it.
const VERSION = 'sequencebreaker-v10'

// Every cache this worker is allowed to delete, and nothing else.
//
// ── WHY A PREFIX AND NOT caches.keys() ────────────────────────────────────
//
// `caches` is ORIGIN-wide, not scope-wide. This bundle is mounted inside a
// larger site — aireadalong.com/games/sequencebreaker/play/ — which runs its own
// service worker with its own cache, `bza-books-v1`. An activate handler that
// deleted every key but VERSION would delete the host application's offline
// library on first install, from inside a game, with nothing in either codebase
// connecting the two. The scope of this worker does not protect against that: it
// limits which FETCHES it sees, not which caches it can open.
//
// So deletion is filtered by prefix. The cost is that a cache this worker wrote
// under some older, differently-named scheme would be orphaned rather than
// collected, which is a leak of a few megabytes in a browser; deleting a
// stranger's data is not a trade worth making against it.
const OWNED = /^sequencebreaker-/

// Everything the game needs to start and play a full run. Relative, so the
// bundle keeps working wherever it is mounted — /games/sequencebreaker/play/ on
// aireadalong.com, the repository root when served locally.
const SHELL = [
  './',
  './startscreen.css',
  './style.css',
  './manifest.webmanifest',
  './engine.js',
  './lessons.js',
  './icons.js',
  './study.js',
  './lens.js',
  './encounters.js',
  './atlas.js',
  './journey.js',
  './guide.js',
  './melody.js',
  './music.js',
  './startscreen.js',
  './saves.js',
  './game.js',
  './valley.webp',
  './actors.webp',
  './scholars.webp',
  './realms.webp',
  './rivals.webp',
]

self.addEventListener('install', e => {
  // `addAll` rejects the whole install if any one entry 404s, which is the
  // behaviour to want: a half-populated cache would serve a game missing a
  // script and look like a bug in the game rather than in this list.
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION && OWNED.test(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', e => {
  const req = e.request
  // Only GETs, and only this origin. A cross-origin request here is the Codex's
  // link out to oeis.org, which must stay a live request.
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return

  // Opening the page, by either name, is answered with './'.
  //
  // The host redirects index.html to its directory, and a browser refuses to open
  // a page from a response that was redirected. When './index.html' was cached
  // under its own name, that is what it held: the first visit worked, and every
  // later one through the site's link to index.html failed with ERR_FAILED. So
  // only './' is stored, which is never redirected. Anything else opened inside
  // this scope goes to the network as usual.
  const at = new URL(req.url), home = new URL('./', self.location)
  const page = req.mode === 'navigate' && (at.pathname === home.pathname || at.pathname === home.pathname + 'index.html')

  e.respondWith(
    caches.match(page ? home.href : req, { ignoreSearch: true }).then(hit => {
      if (hit) return hit
      return fetch(req).then(res => {
        // Cache the music as it is heard. Opaque and error responses are not
        // stored, so a track that failed once can succeed later.
        if (res.ok && /\.mp3$/.test(new URL(req.url).pathname)) {
          const copy = res.clone()
          caches.open(VERSION).then(c => c.put(req, copy))
        }
        return res
      }).catch(() => hit)
    }),
  )
})
