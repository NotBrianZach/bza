/**
 * A conversation kept as a book: "**You:** …" and "**Assistant:** …", in turn.
 * ChatBookCreator writes the first of it and the reader adds to it.
 */
export interface Turn { role: 'user' | 'assistant'; content: string }
const MOST_TURNS = 20
const MOST_TEXT = 24_000

/** The last line of a book brought in by scripts/agent-chats.mjs. Nothing after it means nobody has added to it. */
export const END_OF_IMPORT = '*End of import.*'
export const untouched = (book: string) => book.trimEnd().endsWith(END_OF_IMPORT)

/** A saved conversation, if that is what a file is. */
export function readChatFile(name: string, text: string): { title: string; markdown: string } | null {
  if (!/^\*\*You:\*\* /m.test(text) || !/^\*\*Assistant:\*\* /m.test(text)) return null
  const title = /^\s*# +(.+)/.exec(text)?.[1].trim() || name.replace(/\.[^.]+$/, '')
  return { title: title.slice(0, 300), markdown: text }
}

/** The latest of it, as messages. Starts with something the reader said. */
export function turnsOf(book: string): Turn[] {
  const parts = book.split(/^\*\*(You|Assistant):\*\* ?/m)
  const turns: Turn[] = []
  for (let i = 1; i < parts.length; i += 2) {
    const content = parts[i + 1].replace(/\s*(?:\n---\s*(?:\n(?:#+ [^\n]*|\*End of import\.\*)\s*)?)?$/, '').trim()
    if (content) turns.push({ role: parts[i] === 'You' ? 'user' : 'assistant', content })
  }
  let room = MOST_TEXT
  let from = turns.length
  while (from > 0 && turns.length - from < MOST_TURNS && (room -= turns[from - 1].content.length) >= 0) from--
  while (from < turns.length && turns[from].role !== 'user') from++
  return turns.slice(from)
}

export const asked = (words: string) => `\n\n**You:** ${words}\n\n`
export const answered = (words: string) => `**Assistant:** ${words}\n\n---\n`

/** The words of a reply from /api/chat as they come, and all of them at the end. */
export async function readReply(body: ReadableStream<Uint8Array>, onText: (sofar: string) => void): Promise<string> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let [buffer, all, whole] = ['', '', false]
  for (;;) {
    const { done, value } = await reader.read()
    buffer += done ? '\n' : decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      if (!line.startsWith('data: ')) continue
      if (line.slice(6).trim() === '[DONE]') { whole = true; continue }
      let part: { content?: string; error?: string } = {}
      try { part = JSON.parse(line.slice(6)) } catch { continue }
      if (part.error) throw new Error(part.error)
      if (part.content) onText(all += part.content)
    }
    if (done) {
      if (!whole) throw new Error('The answer was cut off. Try again.')
      return all
    }
  }
}
