import Link from 'next/link'

/**
 * Terms of service.
 *
 * Written 2026-12-08 because this route did not exist. The signup form has
 * linked `/terms` next to a checkbox you have to tick since the form was
 * written, and middleware.ts lists `/terms` among the public paths — so the one
 * page every new account is required to agree to was a 404. Same shell as
 * app/privacy/page.tsx, and the two are meant to be read together: anything
 * about data handling lives there and is referenced, not restated, so they
 * cannot drift into disagreeing.
 *
 * NAMES NO PRICES. Every figure on /billing — the included AI budget per tier,
 * the Pro monthly, the overage multiple, the storage block — is a live number
 * read from quota rows and Stripe. Restating any of them here would make this
 * document wrong the first time one moves, and wrong in a document people are
 * asked to agree to. So this describes the mechanism and points at /billing for
 * the amounts, which is also the only place that can be current.
 *
 * TWO CLAUSES ARE DELIBERATELY ABSENT, and need a human rather than an agent:
 *
 *  1. Governing law and jurisdiction. Nothing in this repo records where the
 *     service is operated from or under which law a dispute would be heard, and
 *     naming a country on a guess would be worse than the silence — it is the
 *     one clause whose being wrong actively misleads.
 *  2. The legal entity. This says "we" and "aireadalong" throughout and never
 *     names a company, because no company name appears anywhere in the codebase
 *     or in the privacy policy either.
 *
 * Add both together when the answers are known, and update the privacy policy
 * in the same pass — it has the same gap.
 */

export const metadata = { title: 'Terms of Service — aireadalong' }

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-4">
      <div className="max-w-2xl mx-auto prose prose-gray dark:prose-invert prose-sm">
        <Link href="/" className="text-sm text-indigo-600 hover:underline no-underline">← Back to aireadalong</Link>

        <h1 className="mt-6">Terms of Service</h1>
        <p className="text-gray-500 text-sm">Last updated: December 2026</p>

        <p>
          These terms cover your use of aireadalong — the reading library, the correlation games at{' '}
          <Link href="/play">/play</Link>, the maths practice at <Link href="/learn">/learn</Link>, the
          browser extension, and the APIs behind them. By creating an account you agree to them. How
          we handle your data is in the <Link href="/privacy">Privacy Policy</Link>, which is part of
          these terms.
        </p>

        <h2>Your account</h2>
        <ul>
          <li>You need a working email address, and you are responsible for what happens under your account.</li>
          <li>One person per account. You may not share credentials or resell access.</li>
          <li>
            You can delete your account at any time by emailing{' '}
            <a href="mailto:hello@aireadalong.com">hello@aireadalong.com</a>. We can close an account
            that is being used to break these terms, and we will tell you why.
          </li>
        </ul>

        <h2>Your content stays yours</h2>
        <p>
          Everything you upload — books, articles, PDFs, notes, highlights, flashcards — remains
          yours. You grant us only the permission needed to run the service for you: to store your
          files, process them for the features you ask for, and send the relevant parts to the
          third-party AI providers listed in the privacy policy when you use a feature that calls
          one.
        </p>
        <p>
          We do not sell your content, and we do not use it to train AI models. That is also stated
          in the privacy policy and it is not a thing we intend to change quietly — if it ever
          changed it would be an email, not a diff.
        </p>

        <h2>What you may upload</h2>
        <p>
          You must have the right to upload what you upload. Personal copies of books you own, work
          you wrote, and public-domain texts are fine. Material you do not have the right to copy is
          not, and that includes using the import tools to pull down a paywalled or licence-restricted
          source.
        </p>
        <p>
          The classic library we ship is public-domain text. Catalogue data and media that appear in
          the correlation games come from third-party providers — Wikipedia, the Cleveland Museum of
          Art, Wikimedia Commons, Deezer and others — and belong to them, under their own terms. They
          are shown to you for play; they are not ours to licence onward.
        </p>
        <p>
          If something you hold the rights to is on the service without your permission, email{' '}
          <a href="mailto:hello@aireadalong.com">hello@aireadalong.com</a> and we will take it down.
        </p>

        <h2>Sharing</h2>
        <p>
          Some features make a link that anybody holding it can open — a shared correlation chain is
          the main one. Those links are unlisted, not private: treat sharing one as publishing it. You
          can delete a share at any time, which stops the link working.
        </p>

        <h2>What the AI does and does not do</h2>
        <p>
          The AI features generate text. They are wrong sometimes, and confidently so. Nothing the
          chat, the tutor, the summaries, the flashcards or the generated problem sets tell you is
          advice you should act on without checking — medical, legal, financial or otherwise.
        </p>
        <p>
          The one narrower claim we do make is about the maths practice loop, and it is narrow on
          purpose. Answers there are ruled by a syntactic check and an exact computation rather than
          by a language model, and a ruling that cannot be decided is returned as undecided rather
          than guessed. That applies to the ruling on your answer. It does not extend to the
          explanations around it, which are generated like everything else.
        </p>

        <h2>Paying</h2>
        <p>
          There is a free tier with a monthly AI budget included, and a Pro subscription with a
          larger one. Current prices, the included amounts, and optional storage blocks are on the{' '}
          <Link href="/billing">billing page</Link> — that page reads them live, so it is the only
          accurate source, and we have deliberately not copied any figure into this document.
        </p>
        <ul>
          <li>
            Payments are handled by Stripe. We never see your card details. Subscriptions renew
            monthly until cancelled.
          </li>
          <li>
            AI usage beyond your included budget is billed after the fact, at a published multiple of
            what the underlying provider charges us, and appears on your next invoice. The billing
            page shows your spend against your budget as you go.
          </li>
          <li>
            Cancel at any time through the billing portal, which is Stripe&apos;s and tells you
            exactly when the cancellation takes effect. Cancelling does not delete your library.
          </li>
          <li>
            We may change prices. If you are subscribed when a price changes, we will tell you before
            it applies to you.
          </li>
          <li>
            If something went wrong — a failed job you were charged for, a run you did not mean to
            start — email us. We would rather refund it than argue.
          </li>
        </ul>

        <h2>Fair use of the service</h2>
        <p>
          Please do not: hammer the import or AI endpoints with automated traffic, use the fetch tools
          to crawl sites at scale, attempt to get around quota or billing limits, resell the API, or
          upload material that is illegal where either of us is. Quotas exist because the AI calls and
          OCR behind these features cost real money per use.
        </p>

        <h2>The service changes, and some of it gets parked</h2>
        <p>
          This is a small service under active development. Features arrive, change shape, and
          occasionally stop being worked on — the browser extension is currently in the last
          category, which is why the home page no longer offers it. We will not delete your content
          to do any of that, and if a feature that holds data is retired you will get a way to export
          what is in it.
        </p>
        <p>
          There is no uptime guarantee. The service is provided as-is, without warranties, and to the
          extent the law allows, our liability is limited to what you have paid us in the preceding
          twelve months. Nothing here limits rights you have that cannot be limited by agreement.
        </p>

        <h2>Changes to these terms</h2>
        <p>
          We will update this page when the terms change and move the date at the top. For a change
          that materially affects you, we will email the address on your account rather than relying
          on you noticing. Continuing to use the service after a change means you accept it.
        </p>

        <h2>Contact</h2>
        <p>
          <a href="mailto:hello@aireadalong.com">hello@aireadalong.com</a>. A real person reads it.
        </p>

        <hr />
        <p className="text-gray-500 text-sm">
          See also: <Link href="/privacy">Privacy Policy</Link> ·{' '}
          <Link href="/about">What this is for</Link>
        </p>
      </div>
    </div>
  )
}
