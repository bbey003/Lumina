export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <div className="flex-1 max-w-3xl mx-auto px-6 py-20">
      <h1 className="text-4xl font-bold tracking-tight mb-2">Terms of Service</h1>
      <p className="text-zinc-500 text-sm mb-12">Last updated: January 2026</p>

      <div className="prose prose-invert max-w-none space-y-8 text-zinc-300 leading-relaxed">
        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">1. Agreement</h2>
          <p>
            By using Lumina, you agree to these Terms. If you don&apos;t agree, please don&apos;t use the service.
            We may update these Terms; we&apos;ll notify you of material changes by email.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">2. Your account</h2>
          <p>
            You&apos;re responsible for keeping your account credentials secure and for everything that happens under
            your account. Tell us right away if you suspect unauthorised access.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">3. Acceptable use</h2>
          <p>You agree not to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Use Lumina to build anything illegal or that violates others&apos; rights.</li>
            <li>Reverse-engineer the platform or scrape it at industrial scale.</li>
            <li>Use it to send spam, phishing, or harassment.</li>
            <li>Train competing AI models on our outputs.</li>
          </ul>
          <p className="mt-3">
            We may suspend accounts that violate these rules. We&apos;ll always try to give you notice and a chance to
            fix the issue first.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">4. Your content</h2>
          <p>
            You retain ownership of everything you create on Lumina. We get a limited licence to host, process, and
            back it up so we can run the service. We don&apos;t use your content to train shared AI models.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">5. Payments</h2>
          <p>
            Paid plans are billed monthly or annually in advance. You can cancel anytime; we won&apos;t charge you
            after that. Refunds are available within 14 days of your first paid charge.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">6. Termination</h2>
          <p>
            You can close your account anytime from settings. We may terminate accounts for non-payment, abuse, or
            legal reasons, with notice when possible.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">7. Liability</h2>
          <p>
            Lumina is provided &quot;as is&quot;. We aim for very high reliability but can&apos;t guarantee zero
            downtime or that the service will meet every requirement. Our maximum liability in any 12-month period is
            the amount you&apos;ve paid us during that period.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">8. Governing law</h2>
          <p>These Terms are governed by the laws of the State of Delaware, USA.</p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">9. Contact</h2>
          <p>
            Questions? Email <a href="mailto:legal@lumina.app" className="text-violet hover:text-white underline">legal@lumina.app</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
