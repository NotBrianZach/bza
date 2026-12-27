'use client'

import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/**
 * What the librarian says, with its links working.
 *
 * The drawer and the dock printed the answer as plain text, so a page it sent
 * you to arrived as brackets. Links inside this app navigate; the rest open in
 * a new tab, so following a source does not close the conversation.
 */
export default function LibrarianProse({ children }: { children: string }) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none break-words text-[length:inherit] leading-relaxed prose-p:my-1.5 prose-ul:my-1.5 prose-ol:my-1.5 prose-li:my-0.5">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children: label }) => href?.startsWith('/')
            ? <Link href={href}>{label}</Link>
            : <a href={href} target="_blank" rel="noopener noreferrer">{label}</a>,
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  )
}
