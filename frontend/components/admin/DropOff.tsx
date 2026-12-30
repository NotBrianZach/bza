'use client'

import { useEffect, useState } from 'react'
import type { Funnel } from '@/lib/funnel'

type Answer = Funnel & { days: number; started: string | null; cutShort: boolean }
const SPANS = [7, 30, 90]
const share = (n: number, of: number) => (of ? `${Math.round((100 * n) / of)}%` : '–')

/** Where new visitors stop, for the admin page. */
export default function DropOff() {
  const [days, setDays] = useState(30)
  const [data, setData] = useState<Answer | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let over = false
    setFailed(false); setData(null)
    fetch(`/api/admin/stats?funnel=${days}`).then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(d => { if (!over) setData(d) }, () => { if (!over) setFailed(true) })
    return () => { over = true }
  }, [days])

  const top = data?.steps[0].visitors ?? 0
  // The step that loses the most people, which is the one to work on.
  const lost = data?.steps.map((s, i) => (i ? data.steps[i - 1].visitors - s.visitors : 0)) ?? []
  const worst = lost.indexOf(Math.max(0, ...lost))

  return (
    <section aria-labelledby="drop-off">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 id="drop-off" className="mr-auto text-lg font-semibold text-gray-800 dark:text-gray-200">Where new visitors stop</h2>
        {SPANS.map(d => (
          <button key={d} type="button" onClick={() => setDays(d)} aria-pressed={d === days}
            className={`min-h-[36px] rounded-lg border px-3 text-sm ${d === days ? 'border-gray-500 bg-gray-200 dark:bg-gray-700' : 'border-gray-300 dark:border-gray-600'}`}>{d} days</button>
        ))}
      </div>
      <div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        {failed && <p role="alert" className="text-sm">This could not be loaded.</p>}
        {!data && !failed && <p className="text-sm text-gray-500 dark:text-gray-400">Counting…</p>}
        {data && !top && <p className="text-sm">No new visitors counted yet{data.started ? ' in this time' : '. Counting starts when this version is released'}.</p>}
        {data && top > 0 && <>
          {worst > 0 && lost[worst] > 0 && (
            <p className="mb-4 text-sm">The biggest loss: <strong>{lost[worst]} of {data.steps[worst - 1].visitors}</strong> stopped after “{data.steps[worst - 1].name}”.</p>
          )}
          <table className="w-full table-fixed text-sm">
            <thead className="text-left text-xs text-gray-500 dark:text-gray-400">
              <tr><th className="w-28 pb-2 font-medium sm:w-52">Step</th><th className="pb-2 font-medium">Visitors</th><th className="hidden w-20 pb-2 text-right font-medium sm:table-cell">Of all</th><th className="w-16 pb-2 text-right font-medium sm:w-36"><span className="sm:hidden">Went on</span><span className="hidden sm:inline">Of the step before</span></th></tr>
            </thead>
            <tbody>{data.steps.map((s, i) => (
              <tr key={s.id} title={`${s.name}: ${s.visitors} of ${top}${i ? `, ${lost[i]} stopped before this` : ''}`} className="hover:bg-gray-50 dark:hover:bg-gray-700/40">
                <td className="py-1.5 pr-3">{s.name}</td>
                <td className="py-1.5"><span className="flex items-center gap-2">
                  <span className="h-5 rounded-r bg-[#257de0]" style={{ width: `calc((100% - 3rem) * ${s.visitors / top})`, minWidth: s.visitors ? 3 : 0 }} />
                  <span className="tabular-nums">{s.visitors}</span>
                </span></td>
                <td className="hidden py-1.5 pl-3 text-right tabular-nums sm:table-cell">{share(s.visitors, top)}</td>
                <td className="py-1.5 pl-3 text-right tabular-nums">{i ? share(s.visitors, data.steps[i - 1].visitors) : ''}</td>
              </tr>
            ))}</tbody>
          </table>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {([['What they tried', data.tried, 'Nothing yet.'], ['Where they came from', data.from, '']] as const).map(([name, list, none]) => (
              <div key={name}>
                <h3 className="mb-1 text-sm font-medium">{name}</h3>
                {!list.length && <p className="text-sm text-gray-500 dark:text-gray-400">{none}</p>}
                <ul className="text-sm">{list.map(x => <li key={x.name} className="flex justify-between gap-3 py-0.5"><span className="min-w-0 truncate">{x.name}</span><span className="tabular-nums">{x.visitors}</span></li>)}</ul>
              </div>
            ))}
          </div>
        </>}
        {data && (
          <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            A visitor is one browser that first came without an account. Robots are left out.
            {data.started && ` Counted since ${new Date(data.started).toLocaleDateString()}.`}
            {data.cutShort && ' There were too many events to read them all, so the oldest are missing.'}
          </p>
        )}
      </div>
    </section>
  )
}
