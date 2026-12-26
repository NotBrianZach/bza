'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useTheme } from '@/components/ThemeProvider'
import { distanceKm, lonNear, type LatLon, type Person } from '@/lib/connect/geometry'
import type { Place } from '@/lib/connect/places'

/**
 * The planner's map: who is coming, where to meet, and what is there.
 *
 * It decides nothing. Every point is one the planner already worked out, so
 * the map and the lists beside it cannot disagree.
 *
 * Leaflet draws it over Mapbox tiles. The token is Mapbox's public kind, meant
 * to be read by a browser; it is an environment variable so it can be changed
 * without editing code. Leaflet touches `window` on import, so this has to be
 * loaded with `ssr: false`.
 */

const TOKEN = process.env.NEXT_PUBLIC_MAPBOX_TOKEN

export interface Meeting {
  label: string
  point: LatLon
  /** The people whose journeys end here. One meeting has everybody. */
  memberIds: string[]
}

const STYLE = { light: 'mapbox/streets-v12', dark: 'mapbox/dark-v11' } as const

const pin = (kind: 'person' | 'meeting', text: string) => {
  const el = document.createElement('span')
  el.textContent = text
  el.className = kind === 'meeting'
    ? 'flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-rose-600 text-sm font-bold text-white shadow-lg'
    : 'flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-xs font-semibold text-white shadow'
  const size = kind === 'meeting' ? 32 : 28
  return L.divIcon({ html: el, className: '', iconSize: [size, size], popupAnchor: [0, -size / 2] })
}

/**
 * Popup contents as DOM nodes and never as an HTML string: names come from
 * whoever typed them and from OpenStreetMap, which anybody can edit.
 */
function popup(title: string, lines: (string | undefined)[], directionsTo?: LatLon) {
  const box = document.createElement('div')
  const head = document.createElement('strong')
  head.textContent = title
  box.append(head)
  for (const line of lines) {
    if (!line) continue
    const row = document.createElement('div')
    row.textContent = line
    box.append(row)
  }
  if (directionsTo) {
    const a = document.createElement('a')
    a.href = `https://www.google.com/maps/dir/?api=1&destination=${directionsTo.lat},${directionsTo.lon}`
    a.target = '_blank'
    a.rel = 'noopener noreferrer'
    a.textContent = 'Directions'
    box.append(a)
  }
  return box
}

const km = (n: number) => (n < 10 ? `${n.toFixed(1)} km` : `${Math.round(n)} km`)

export default function MeetingMap({ people, meetings, places, picks, radiusKm }: {
  people: Person[]
  meetings: Meeting[]
  places: Place[]
  /** Ids of shortlisted places, drawn so they stand out from the rest. */
  picks: string[]
  /** The search radius around the meeting point. Null draws no circle. */
  radiusKm: number | null
}) {
  const { theme } = useTheme()
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const drawn = useRef<L.LayerGroup | null>(null)
  const framed = useRef('')

  useEffect(() => {
    if (!box.current) return
    const m = L.map(box.current, {
      center: [25, 0],
      zoom: 1,
      /* On a phone one finger scrolls the page and two move the map. With
         dragging on, the map swallows the scroll of anybody passing over it. */
      dragging: !L.Browser.mobile,
      scrollWheelZoom: false,
    })
    m.attributionControl.setPrefix(false)
    /* The wheel zooms once the map has been clicked, for the same reason. */
    m.on('click', () => m.scrollWheelZoom.enable())
    m.on('mouseout', () => m.scrollWheelZoom.disable())
    drawn.current = L.layerGroup().addTo(m)
    map.current = m
    framed.current = ''
    return () => { m.remove(); map.current = null; drawn.current = null }
  }, [])

  useEffect(() => {
    if (!map.current) return
    const tiles = L.tileLayer(
      `https://api.mapbox.com/styles/v1/${STYLE[theme]}/tiles/512/{z}/{x}/{y}{r}?access_token=${TOKEN}`,
      {
        tileSize: 512,
        zoomOffset: -1,
        minZoom: 1,
        maxZoom: 19,
        attribution:
          '© <a href="https://www.mapbox.com/about/maps/">Mapbox</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> <a href="https://apps.mapbox.com/feedback/">Improve this map</a>',
      },
    ).addTo(map.current)
    return () => { tiles.remove() }
  }, [theme])

  useEffect(() => {
    const m = map.current
    const layer = drawn.current
    if (!m || !layer) return
    layer.clearLayers()

    /* Everything is drawn on the same side of the date line as this point, or
       two people in Fiji get a line across the whole world. */
    const origin = meetings[0]?.point ?? people[0]
    const at = (p: LatLon): L.LatLngTuple => [p.lat, lonNear(p.lon, origin?.lon ?? 0)]
    const everything: L.LatLngTuple[] = []

    for (const meeting of meetings) {
      for (const p of people.filter(x => meeting.memberIds.includes(x.id))) {
        L.polyline([at(p), at(meeting.point)], { color: '#6366f1', weight: 2, opacity: 0.6, dashArray: '4 6' }).addTo(layer)
      }
    }
    if (radiusKm && meetings.length === 1) {
      L.circle(at(meetings[0].point), {
        radius: radiusKm * 1000, color: '#e11d48', weight: 1, fillOpacity: 0.05, interactive: false,
      }).addTo(layer)
    }
    for (const place of places) {
      const picked = picks.includes(place.id)
      L.circleMarker(at(place), {
        radius: picked ? 9 : 6, color: '#fff', weight: 2,
        fillColor: picked ? '#f59e0b' : '#0d9488', fillOpacity: 1,
      }).bindPopup(popup(place.name, [
        picked ? 'On your shortlist' : undefined,
        place.detail,
        meetings.length === 1 ? `${km(distanceKm(meetings[0].point, place))} from the meeting point` : undefined,
      ], place)).addTo(layer)
    }
    for (const p of people) {
      everything.push(at(p))
      L.marker(at(p), { icon: pin('person', [...p.label][0]?.toUpperCase() ?? '?'), title: p.label, alt: p.label })
        .bindPopup(popup(p.label, ['Starting from here'])).addTo(layer)
    }
    meetings.forEach((meeting, i) => {
      everything.push(at(meeting.point))
      L.marker(at(meeting.point), {
        icon: pin('meeting', meetings.length > 1 ? String(i + 1) : '★'),
        title: meeting.label, alt: meeting.label, zIndexOffset: 1000,
      }).bindPopup(popup(meeting.label, [], meeting.point)).addTo(layer)
    })

    /* Move the view only when there is something new to look at. Otherwise a
       reader who had zoomed in would be thrown back out by an unrelated change. */
    const showPlaces = places.length > 0 && meetings.length === 1
    const frame = JSON.stringify([showPlaces ? places.map(p => p.id) : [], everything])
    if (everything.length && frame !== framed.current) {
      const target = showPlaces ? [at(meetings[0].point), ...places.map(at)] : everything
      m.fitBounds(L.latLngBounds(target), { padding: [36, 36], maxZoom: 15 })
    }
    framed.current = frame
  }, [people, meetings, places, picks, radiusKm])

  return (
    /* `isolate` keeps Leaflet's z-indexes, which reach 1000, under the app's
       own menus and drawers. */
    <div className="relative isolate overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
      <div ref={box} role="region" aria-label="Map of everyone's starting points and where to meet" className="h-72 w-full sm:h-96" />
      <a
        href="https://www.mapbox.com/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Mapbox"
        className="absolute bottom-1 left-2 z-[1000]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mapbox-logo.svg" alt="" width={88} height={23} />
      </a>
    </div>
  )
}
