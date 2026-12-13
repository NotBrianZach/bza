'use client'

import { useState } from 'react'
import { Upload, X, AlertCircle, ClipboardType, Link as LinkIcon, Rss, Mail, MessageSquare } from 'lucide-react'
import FeedBrowser from '@/components/FeedBrowser'
import UpgradeGate, { UpgradeReason } from './UpgradeGate'
import { FileTab } from './upload/FileTab'
import { UrlTab } from './upload/UrlTab'
import { NewsletterTab } from './upload/NewsletterTab'
import { ChatBookCreator } from './upload/ChatBookCreator'
import { PasteTab } from './upload/PasteTab'
import { MangaUploader } from './upload/MangaUploader'
import type { ContentType } from './upload/types'

interface BookUploadProps {
  useLocalStorage?: boolean
  isPro?: boolean
  onSuccess?: () => void
  onCancel?: () => void
}

type Tab = 'file' | 'paste' | 'url' | 'feed' | 'newsletter' | 'chat'

/*
 * `paste` sits second, next to File, because the two answer the same question
 * — "I already have this text" — and the rest of the row answers "go and get
 * something". Putting it at the end, where Browse used to be, would have filed
 * a paste with the remote sources it is the opposite of.
 *
 * ── Browse is gone ────────────────────────────────────────────────────────
 *
 * Removed on request, and it was already a dead end: its one button pushed to
 * `/site`, and there is no `/site` route. `app/` has no `site` directory, the
 * only match in the tree is `app/api/site-extract/route.ts`, and the single
 * entry in next.config.js's `redirects()` is `/dashboard` → `/`. So the tab
 * offered a browsing session that 404'd.
 *
 * `components/upload/BrowseTab.tsx` went with it rather than being left
 * unmounted, because restoring the tab is not the work — building `/site` is,
 * and whoever does that will want a launcher written against whatever it
 * actually takes. The old one is in the history if it helps.
 */
const TABS: { id: Tab; icon: typeof Upload; label: string }[] = [
  { id: 'file',       icon: Upload,        label: 'File' },
  { id: 'paste',      icon: ClipboardType, label: 'Paste' },
  { id: 'url',        icon: LinkIcon,      label: 'URL' },
  { id: 'feed',       icon: Rss,           label: 'Feeds' },
  { id: 'newsletter', icon: Mail,          label: 'Email' },
  { id: 'chat',       icon: MessageSquare, label: 'Chat' },
]

export default function BookUpload({ useLocalStorage = false, isPro = false, onSuccess, onCancel }: BookUploadProps) {
  const [tab, setTab] = useState<Tab>('file')
  const [title, setTitle] = useState('')
  const [contentType, setContentType] = useState<ContentType>('fiction')
  const [error, setError] = useState<string | null>(null)
  const [gateReason, setGateReason] = useState<UpgradeReason | null>(null)

  const switchTab = (next: Tab) => {
    setTab(next)
    setError(null)
  }

  return (
    <div className="card max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold">Add Text</h2>
        {onCancel && (
          <button onClick={onCancel} className="text-gray-500 dark:text-gray-400 hover:text-gray-700">
            <X size={24} />
          </button>
        )}
      </div>

      {/* Tab switcher.

          A 3-column grid until `sm`, one flex row above it. The row was a
          plain `flex` whose items each carried an icon and a word, so their
          intrinsic width did not fit a phone: 346px of tabs in a 308px box at
          390px wide, with no `overflow-x-auto` to reach the rest. The tabs
          past the edge were not merely ugly, they were UNCLICKABLE — Chat was
          half off the screen and Browse entirely gone before it was removed.

          A grid rather than `flex-wrap` because wrapping leaves a ragged last
          row that moves as tabs are added or removed; three columns gives six
          tabs two even rows and keeps every label readable, which is the thing
          an icons-only breakpoint would have traded away. */}
      <div className="grid grid-cols-3 sm:flex gap-1 mb-6 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
        {TABS.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => switchTab(id)}
            className={`sm:flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-sm font-medium transition-colors ${tab === id ? 'bg-white dark:bg-gray-800 shadow text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start">
          <AlertCircle className="text-red-600 mr-2 flex-shrink-0 mt-0.5" size={20} />
          <p className="text-sm text-red-600">
            {error}
            {(error.includes('quota') || error.includes('Upgrade') || error.includes('upgrade')) && (
              <> <a href="/billing" className="underline font-medium">Manage your plan →</a></>
            )}
          </p>
        </div>
      )}

      {tab === 'url' && (
        <UrlTab
          useLocalStorage={useLocalStorage}
          isPro={isPro}
          title={title}
          onTitleChange={setTitle}
          contentType={contentType}
          onContentTypeChange={setContentType}
          onError={setError}
          onSuccess={onSuccess}
        />
      )}

      {/* No `title`/`contentType` from this component's state, unlike the URL
          and File tabs. Those two share them because a fetch can SUPPLY a
          title and the tab then edits it; a paste has no source to take one
          from, so the state has nowhere to come from and belongs inside the
          tab that owns it. */}
      {tab === 'paste' && (
        <PasteTab
          useLocalStorage={useLocalStorage}
          onError={setError}
          onSuccess={onSuccess}
        />
      )}

      {tab === 'newsletter' && <NewsletterTab useLocalStorage={useLocalStorage} />}

      {tab === 'feed' && <FeedBrowser isAuthenticated={!useLocalStorage} onBookAdded={onSuccess} />}

      {tab === 'chat' && <ChatBookCreator useLocalStorage={useLocalStorage} onSuccess={onSuccess} />}

      {tab === 'file' && contentType === 'manga' && (
        <MangaUploader
          useLocalStorage={useLocalStorage}
          title={title}
          onTitleChange={setTitle}
          onSuccess={onSuccess}
        />
      )}

      {tab === 'file' && contentType !== 'manga' && (
        <FileTab
          useLocalStorage={useLocalStorage}
          isPro={isPro}
          title={title}
          onTitleChange={setTitle}
          contentType={contentType}
          onContentTypeChange={setContentType}
          onError={setError}
          onGateReason={setGateReason}
          onSuccess={onSuccess}
          onCancel={onCancel}
        />
      )}

      {gateReason && (
        <UpgradeGate
          open
          reason={gateReason}
          isAuthenticated={!useLocalStorage}
          onClose={() => setGateReason(null)}
        />
      )}
    </div>
  )
}
