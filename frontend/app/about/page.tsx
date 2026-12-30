import Link from 'next/link'

/**
 * What the site is for, said to somebody who has just arrived.
 *
 * It says what you can do here and what to be careful of, in ordinary words. The
 * thinking behind the design (compression, search, matching) is in
 * docs/TRIAD_IA.md and stays there: two versions of this page tried to explain it
 * and read as theory about a site rather than a description of one.
 *
 * Only what works today, and no counts of games or subjects: those change.
 */

export const metadata = { title: 'What this is for — aireadalong' }

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto prose prose-gray dark:prose-invert">
        <Link href="/" className="text-sm text-indigo-600 dark:text-indigo-300 hover:underline no-underline">← Back to aireadalong</Link>

        <h1 className="mt-6">What this is for</h1>

        <p>
          It is for reading difficult things and finding out whether you understood them. There is
          also maths practice, and a game about how things are connected.
        </p>

        <h2>Reading</h2>
        <p>
          Add a book, an article or a PDF and read it here. You can ask the tutor about the page you
          are on, take a quiz on it, or turn a sentence into a flashcard that comes back later.
        </p>
        <p>
          You can also have the main ideas picked out of what you read. You choose which to keep,
          and each one links back to the passage it came from. Over several books they add up to a
          map of what you have read.
        </p>
        <p><Link href="/upload">Add something to read</Link></p>

        <h2>Maths practice</h2>
        <p>
          Pick a topic and work through problems. If you get stuck, there are hints and a tutor. The
          map shows what each topic depends on, so you can go back to whatever is missing.
        </p>
        <p>
          Your answers are checked by calculation, not by AI. If an answer can&rsquo;t be checked
          that way, you are told so.
        </p>
        <p><Link href="/learn">Try a problem</Link></p>

        <h2>Connection games</h2>
        <p>
          You offer a song, a painting, a theorem or something else, and an AI partner answers with
          another that connects to it. Then it is your turn. The connection has to be something you
          can notice in the things themselves: coming out in the same year doesn&rsquo;t count.
        </p>
        <p><Link href="/play">Play a game</Link></p>

        <h2>Before you rely on it</h2>
        <p>
          The tutor and the game partner are AI, and they are sometimes wrong. When it matters, check
          what they say against the text.
        </p>
        <p>
          You can try all of this without an account. Books you add are kept in your browser until
          you make one, and then they move into it. AI use has a monthly limit unless you are on Pro.
        </p>
      </div>
    </div>
  )
}
