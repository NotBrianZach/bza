'use client'

import { useState } from 'react'
import { booksQueries } from '@/lib/queries'
import { readChatFile } from '@/lib/chatBook'
import { emitBookAdded } from '@/lib/libraryEvents'

const SAID = { added: 'added', updated: 'brought up to date', same: 'already here', continued: 'left alone, as you have gone on with it here' }

/** Saved conversations, each a book. For signed-in readers: they go to the library, and no model sees them until it is asked to. */
export default function ImportChats() {
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState<string[]>([])

  const add = async (files: File[]) => {
    setBusy(true); setSaid([])
    let changed: number | null = null
    for (const f of files) {
      let line: string
      try {
        const chat = readChatFile(f.name, await f.text())
        if (chat) {
          const { id, how } = await booksQueries.importChat(chat.title, chat.markdown)
          if (how === 'added' || how === 'updated') changed = id
          line = `${chat.title}: ${SAID[how]}`
        } else line = `${f.name}: not a saved conversation. It needs lines starting **You:** and **Assistant:**`
      } catch (e) { line = `${f.name}: ${(e as Error).message || 'could not be added'}` }
      setSaid(s => [...s, line])
    }
    if (changed !== null) emitBookAdded(changed)
    setBusy(false)
  }

  return (
    <details className="mb-3 text-sm text-gray-600 dark:text-gray-300">
      <summary className="cursor-pointer">Bring in saved conversations</summary>
      <div className="mt-2 space-y-2">
        <p className="text-xs">Markdown files with <code>**You:**</code> and <code>**Assistant:**</code> before each turn. Each becomes a book you can go on with. Add a newer copy to bring one up to date.</p>
        <input type="file" multiple accept=".md,.markdown,.txt,text/markdown,text/plain" disabled={busy} aria-label="Saved conversations"
          onChange={e => { const files = [...(e.target.files ?? [])]; e.target.value = ''; if (files.length) void add(files) }} />
        {busy && <p role="status">Adding…</p>}
        {said.length > 0 && <ul role="status" className="list-disc pl-5 text-xs">{said.map((s, i) => <li key={i}>{s}</li>)}</ul>}
      </div>
    </details>
  )
}
