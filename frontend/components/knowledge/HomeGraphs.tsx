'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'

type Node = { id: string; title: string }
type Graph = { nodes: Node[]; edges: { from: string; to: string }[] }
type Neighbour = Node & { relation: string; outward: boolean }

function Network({ center, neighbours, visit }: {
  center: Node; neighbours: Neighbour[]; visit: (id: string) => void
}) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_12%_minmax(0,1.5fr)] items-center py-3 text-sm">
      <strong className="rounded-xl bg-sky-100 p-3 text-center text-sky-900 break-words dark:bg-sky-900 dark:text-sky-100">
        {center.title}
      </strong>
      <svg aria-hidden="true" className="h-full w-full text-sky-400" viewBox="0 0 100 100" preserveAspectRatio="none">
        {neighbours.map((n,i) => <path key={i} fill="none" stroke="currentColor" strokeWidth="1.5"
          vectorEffect="non-scaling-stroke" d={`M0 50 C50 50 50 ${100*(i+.5)/neighbours.length} 100 ${100*(i+.5)/neighbours.length}`} />)}
      </svg>
      <div className="grid auto-rows-fr gap-2">
        {neighbours.map((n,i) => <button key={i} type="button" onClick={() => visit(n.id)}
          className="break-words rounded-lg border border-gray-200 px-3 py-2 text-left hover:border-sky-400 dark:border-gray-700">
          <span className="block text-xs text-sky-700 dark:text-sky-300">{n.outward ? '→' : '←'} {n.relation}</span>
          {n.title}
        </button>)}
        {!neighbours.length && <p className="text-sm">No connections yet.</p>}
      </div>
    </div>
  )
}

export default function HomeGraphs({ signedIn }: { signedIn: boolean }) {
  const [atlas,setAtlas] = useState<Graph>()
  const [focus,setFocus] = useState('')
  const [personal,setPersonal] = useState(false)
  const [idea,setIdea] = useState('')
  const [map,setMap] = useState<{ center: Node; links: Neighbour[] }>()
  const [notice,setNotice] = useState('')
  const [atlasError,setAtlasError] = useState(false)

  useEffect(() => {
    const ctl = new AbortController()
    fetch('/api/concept-preview', { signal: ctl.signal }).then(async r => {
      if (!r.ok) throw Error()
      const graph: Graph = await r.json()
      setAtlas(graph)
      setFocus(graph.nodes.find(n => graph.edges.filter(e => e.from === n.id).length >= 2)?.id ?? graph.nodes[0]?.id ?? '')
    }).catch(() => { if (!ctl.signal.aborted) setAtlasError(true) })
    return () => ctl.abort()
  }, [])

  useEffect(() => {
    if (!personal || !signedIn) return
    let live = true
    setMap(undefined)
    setNotice('Loading your connections…')
    import('@/lib/queries/knowledgeMap').then(async ({ mapQueries }) => {
      const center = idea ? await mapQueries.idea(idea) : (await mapQueries.ideas('', 'all', 0)).ideas[0]
      if (!live) return
      if (!center) { setNotice('Accept an idea from a book to start your map.'); return }
      const { links } = await mapQueries.around(center)
      if (live) setMap({ center, links: links.slice(0,3).map(l => ({
        ...l.other, relation: l.predicate.replace(/_/g,' '), outward: l.outward,
      })) })
    }).catch(() => { if (live) setNotice('Could not load your map. Open the full map to retry.') })
    return () => { live = false }
  }, [personal,signedIn,idea])

  const nodes = new Map(atlas?.nodes.map(n => [n.id,n]))
  const center = nodes.get(focus)
  const links = atlas?.edges.filter(e => e.from === focus || e.to === focus).map(e => {
    const outward = e.from === focus
    return { ...nodes.get(outward ? e.to : e.from)!, outward, relation: outward ? 'leads to' : 'requires' }
  }) ?? []
  return (
    <section aria-label="Concept graphs" className="mb-5 rounded-2xl border border-gray-200 p-4 dark:border-gray-700">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Concept graphs</h2>
        <div className="flex gap-3 text-sm">
          <button type="button" aria-pressed={!personal} onClick={() => setPersonal(false)} className={!personal ? 'font-semibold underline' : ''}>Math atlas</button>
          {signedIn && <button type="button" aria-pressed={personal} className={personal ? 'font-semibold underline' : ''} onClick={() => setPersonal(true)}>My map</button>}
        </div>
      </div>
      {personal && signedIn ? map ? <Network center={map.center} neighbours={map.links} visit={setIdea} /> : <p>{notice}</p>
        : center ? <Network center={center} neighbours={links.slice(0,3)} visit={setFocus} />
          : <p className="py-3 text-sm">{atlasError || atlas ? 'Preview unavailable' : 'Loading prerequisites…'}</p>}
      <div className="flex flex-wrap justify-between gap-2 text-sm text-sky-700 dark:text-sky-300">
        <Link href={personal ? '/knowledge' + (map ? '?idea='+encodeURIComponent(map.center.id) : '') : '/learn?tab=concepts&scope=atlas'}>Open full map →</Link>
        <a href="/transfer-lab.html">Transfer Lab ↗</a>
      </div>
    </section>
  )
}
