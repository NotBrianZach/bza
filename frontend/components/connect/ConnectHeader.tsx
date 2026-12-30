import Link from 'next/link'
import { ArrowLeft, Users } from 'lucide-react'

const PAGES = [
  { href: '/connect', name: 'Meet halfway' },
  { href: '/connect/exercise', name: 'Exercise' },
]

/** The top of every page in this section, and the way between them. */
export default function ConnectHeader({ here, children }: { here: string; children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 pt-4">
        <Link
          href="/"
          className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 inline-flex items-center gap-1 mb-2"
        >
          <ArrowLeft size={13} /> Home
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <Users size={22} /> Socialize
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-2xl">{children}</p>
        <nav aria-label="Socialize" className="mt-3 flex gap-4">
          {PAGES.map(p => (
            <Link key={p.href} href={p.href} aria-current={p.href === here ? 'page' : undefined}
              className={`border-b-2 px-1 py-2 text-sm font-medium ${p.href === here
                ? 'border-primary-500 text-gray-900 dark:text-gray-100'
                : 'border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-100'}`}>{p.name}</Link>
          ))}
        </nav>
      </div>
    </div>
  )
}
