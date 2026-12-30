import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import 'katex/dist/katex.min.css'
import AuthProvider from '@/components/AuthProvider'
import Arrivals from '@/components/Arrivals'
import { ThemeProvider } from '@/components/ThemeProvider'
import LibrarianDock from '@/components/LibrarianDock'
import PreviewBanner from '@/components/PreviewBanner'
import UpdatePrompt from '@/components/UpdatePrompt'
import { missingFilesScript } from '@/lib/missingFiles'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AI Read Along — Read with a tutor that asks you questions',
  description: 'Add any book, article or PDF. See its ideas as a map, and talk them through with a tutor that asks you questions. Try it on a short passage, no account needed.',
  keywords: ['AI reading', 'book AI', 'PDF reader', 'AI tutor', 'audiobook', 'flashcards', 'problem sets', 'translate books'],
  // The manifest covers the install prompt; these cover the two places that do
  // not read it — the tab strip, and iOS, which takes a screenshot of the page
  // when "Add to Home Screen" finds no apple-touch-icon. All of them are
  // rasterised from one mark by scripts/make-pwa-icons.mjs.
  icons: {
    icon: [
      { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
  },
  openGraph: {
    title: 'AI Read Along',
    description: 'Read anything with a tutor that asks you questions, and a map of the ideas in it.',
    url: 'https://aireadalong.com',
    siteName: 'AI Read Along',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Read Along',
    description: 'Read anything with a tutor that asks you questions, and a map of the ideas in it.',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

const isDev = process.env.NEXT_PUBLIC_APP_ENV !== 'production'
const cfAnalyticsToken = process.env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN

// Prevents flash of wrong theme on load
const themeScript = `
  (function() {
    try {
      var t = localStorage.getItem('theme');
      if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      if (t === 'dark') document.documentElement.classList.add('dark');
      var c = localStorage.getItem('bza-reader-text-color');
      if (c) document.documentElement.style.setProperty('--bza-reader-text', c);
    } catch(e) {}
  })()
`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: missingFilesScript }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#4f46e5" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(()=>{})` }} />
        {cfAnalyticsToken && (
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={`{"token": "${cfAnalyticsToken}"}`}
          />
        )}
      </head>
      <body className={`${inter.className} bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100`}>
        {isDev && (
          <div className="w-full bg-amber-400 text-amber-900 text-center text-xs font-semibold py-1 px-4 z-[9999] sticky top-0">
            Development environment — data and payments are not real
          </div>
        )}
        <PreviewBanner />
        <ThemeProvider>
          <AuthProvider>
            {children}
            <UpdatePrompt />
            <Arrivals />
            {/* The librarian, on every page. Inside AuthProvider because it
                renders nothing signed out, and last in the tree so its fixed
                position sits above the page rather than inside whatever
                stacking context the page happens to make. */}
            <LibrarianDock />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
