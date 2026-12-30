'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { AlertCircle, MessageSquare, Loader2, Save } from 'lucide-react'
import { PromptInput } from '../PromptInput'
import ModelPicker from '../ModelPicker'
import ImportChats from './ImportChats'
import { booksQueries } from '@/lib/queries'
import { maybeAutoCover } from '@/lib/queries/images'
import { MODEL_DEFAULTS, getModelChoice, setModelChoice } from '@/lib/persona'
import { supabase } from '@/lib/supabase'
import { answered, asked } from '@/lib/chatBook'
import { saveLocalBook, saveBookContent } from '@/lib/localStorage'

interface ChatMsg {
  id: string
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
}

export function ChatBookCreator({ useLocalStorage, onSuccess }: { useLocalStorage: boolean; onSuccess?: () => void }) {
  const router = useRouter()
  const [messages, setMessages] = useState<ChatMsg[]>([])
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [chatTitle, setChatTitle] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  /*
   * The model this conversation runs on, remembered across visits.
   *
   * Seeded from the module default and then read from storage in an effect,
   * rather than `useState(() => getModelChoice(…).model)`. A lazy initialiser
   * would run twice with two different answers: `localStorage` does not exist
   * when Next prerenders this on the server, so the server render would get the
   * default and the hydration render the stored id — a mismatch on the picker's
   * own label. The effect pattern is the one AiModelsSection uses for the same
   * key, and it settles before anyone can type.
   */
  const [model, setModel] = useState(MODEL_DEFAULTS.chatBook.model)
  useEffect(() => { setModel(getModelChoice('chatBook').model) }, [])

  const chooseModel = (modelId: string) => {
    setModel(modelId)
    /* Persisted on pick, not on send — the point is that choosing is enough,
       and a conversation abandoned before its first message should still have
       moved the default. */
    setModelChoice('chatBook', modelId)
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  /* No FormEvent: PromptInput owns the form and its key handling, and calls
     this with nothing. The parameter was only ever there to be
     preventDefault'd. */
  const handleSend = async () => {
    if (!input.trim() || isSending) return

    const text = input.trim()
    setInput('')
    setIsSending(true)
    setError(null)

    const userMsgId = `user-${Date.now()}`
    const assistantMsgId = `stream-${Date.now()}`

    setMessages(prev => [...prev, { id: userMsgId, role: 'user', content: text }])
    setMessages(prev => [...prev, { id: assistantMsgId, role: 'assistant', content: '', streaming: true }])

    // Auto-generate title from first message
    if (!chatTitle && messages.length === 0) {
      setChatTitle(text.length > 60 ? text.slice(0, 57) + '…' : text)
    }

    try {
      const { data: { session } } = await supabase.auth.getSession()

      const historyMsgs = messages.map(m => ({ role: m.role, content: m.content }))
      historyMsgs.push({ role: 'user', content: text })

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(session?.access_token ? { 'Authorization': `Bearer ${session.access_token}` } : {}),
        },
        /* `model` was absent here, so every conversation ran on the route's
           own fallback and the picker would have been decorative. The route
           has no allowlist — it forwards whatever arrives — which is why the
           picker offers only ids the key says are callable. */
        body: JSON.stringify({ messages: historyMsgs, model }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Request failed' }))
        throw new Error(err.error || `Error ${response.status}`)
      }

      const reader = response.body!.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let fullContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') continue
          try {
            const parsed = JSON.parse(data)
            if (parsed.content) {
              fullContent += parsed.content
              setMessages(prev => prev.map(m =>
                m.id === assistantMsgId ? { ...m, content: fullContent } : m
              ))
            }
          } catch {}
        }
      }

      setMessages(prev => prev.map(m =>
        m.id === assistantMsgId ? { ...m, streaming: false } : m
      ))
    } catch (err: any) {
      setError(err.message || 'Failed to send')
      setMessages(prev => prev.filter(m => m.id !== assistantMsgId))
    } finally {
      setIsSending(false)
    }
  }

  const saveAsBook = async () => {
    if (messages.length < 2) return
    setIsSaving(true)
    setError(null)

    try {
      /*
       * Format chat as readable markdown, in the shape the READER APPENDS IN.
       *
       * This used `## You` / `## Assistant` headings while
       * BookReader.sendChatBookMessage appends `**You:**` / `**Assistant:**`.
       * Both render, so nothing looked broken — but a conversation continued
       * after saving would have had two different conventions in one
       * document, the seam landing exactly where the save happened. Since
       * the whole point of this change is that the book stays continuable,
       * matching the append format is part of the fix rather than a tidy-up.
       */
      const title = chatTitle || 'Chat conversation'
      let markdown = `# ${title}\n\n`
      markdown += `*Created ${new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}*\n\n---\n`

      for (const msg of messages) {
        if (msg.role === 'user') {
          markdown += asked(msg.content)
        } else {
          markdown += answered(msg.content)
        }
      }

      if (useLocalStorage) {
        const nb = saveLocalBook({
          user_id: '', title, file_path: 'local',
          total_pages: Math.max(1, Math.ceil(markdown.length / 2000)), summary: '',
          /* The local path has to carry the type too, or a signed-out user
             gets the same dead-end book the signed-in one used to. */
          content_type: 'chat_book',
        })
        saveBookContent(nb.id, markdown)
        onSuccess?.()
        router.push(`/books/${nb.id}`)
      } else {
        /* createChatBook, not upload(). See its header: `upload` would set
           content_type from articleType, and only 'chat_book' is continuable.
           It also skips a pointless round trip through File → text. */
        const book = await booksQueries.createChatBook(title, markdown)
        maybeAutoCover(book)
        onSuccess?.()
        router.push(`/books/${book.id}`)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex flex-col" style={{ minHeight: 400 }}>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
        Have a conversation with AI, then save it as a readable book in your library.
      </p>

      {!useLocalStorage && <ImportChats />}

      {/* Title */}
      <input
        type="text"
        value={chatTitle}
        onChange={e => setChatTitle(e.target.value)}
        placeholder="Conversation title (auto-generated from first message)"
        className="input text-sm mb-3"
      />

      {/* Model. Above the transcript rather than beside the send button,
          because it is a decision made once per conversation and a control
          that sits next to Send reads as part of sending.

          Not disabled while a reply streams: switching mid-conversation is
          legitimate — the history is replayed on every request, so the next
          turn simply runs on the new model — and the only thing a change
          cannot do is rewrite the turn already in flight. */}
      <div className="mb-3">
        <ModelPicker value={model} onChange={chooseModel} />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-3 space-y-3 mb-3" style={{ maxHeight: 360 }}>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 py-8">
            <MessageSquare size={32} className="mb-2 text-gray-300" />
            <p className="text-sm">Start a conversation</p>
            <p className="text-xs mt-1">Ask anything — your chat will become a book</p>
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                msg.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700'
              }`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
                {msg.streaming && <span className="inline-block w-1.5 h-4 bg-purple-500 animate-pulse ml-0.5 align-text-bottom rounded-sm" />}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {error && (
        <p className="text-xs text-red-500 mb-2 flex items-center gap-1">
          <AlertCircle size={12} /> {error}
        </p>
      )}

      {/* Input — small until you reach for it.

          `compactWhenIdle` is the same opt-in the chat-book READER takes, and
          this tab is the surface the behaviour was asked for second: the
          resting box was 38px of a panel whose own content is 360px, which on
          a desktop `max-w-2xl` card reads as a text area rather than as a
          line you type one question into. Idle is empty AND unfocused, so it
          grows the moment you click it and never shrinks under your caret.

          AND THAT IS WHY `autoFocus` IS GONE, rather than an unrelated tidy-up.
          React's autoFocus calls .focus() on mount, which fires onFocus, which
          sets `focused` — so a compact-when-idle box that autofocuses is never
          idle, and the box would have been full height on arrival exactly as
          before. The two props contradict each other; keeping both would have
          looked like the fix and changed nothing. The cost is one click before
          typing, on a tab you reached by clicking. */}
      <div className="mb-3">
        <PromptInput
          value={input}
          onChange={setInput}
          onSend={() => handleSend()}
          sending={isSending}
          disabled={isSending}
          compactWhenIdle
        />
      </div>

      {/* Save as book */}
      <button
        onClick={saveAsBook}
        disabled={messages.length < 2 || isSaving || isSending}
        className="btn btn-primary w-full flex items-center justify-center gap-2 py-2.5 disabled:opacity-40"
      >
        {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {isSaving ? 'Saving…' : `Save as book (${messages.length} messages)`}
      </button>
    </div>
  )
}
