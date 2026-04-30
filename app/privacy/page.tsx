import Link from "next/link";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="flex-1 max-w-3xl mx-auto px-6 py-20">
      <h1 className="text-4xl font-bold tracking-tight mb-2">Privacy Policy</h1>
      <p className="text-zinc-500 text-sm mb-12">Last updated: January 2026</p>

      <div className="prose prose-invert max-w-none space-y-8 text-zinc-300 leading-relaxed">
        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">1. Who we are</h2>
          <p>
            Lumina Labs (&quot;Lumina&quot;, &quot;we&quot;, &quot;our&quot;) provides an AI-powered platform for
            building digital products. This policy explains what data we collect, why, and what your rights are under
            the GDPR, CCPA, and similar laws.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">2. What we collect</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li><strong>Account data:</strong> name, email, hashed password, avatar.</li>
            <li><strong>Usage data:</strong> pages visited, features used, performance metrics — only with your consent.</li>
            <li><strong>Billing data:</strong> handled by Stripe; we never see card details.</li>
            <li><strong>Content:</strong> projects, prompts, and assets you create. You retain ownership.</li>
            <li><strong>Cookies:</strong> a small set of necessary cookies for sessions, plus optional analytics and marketing cookies you control via the consent banner.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">3. Why we collect it</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>To operate the service (authentication, billing, support).</li>
            <li>To improve the product (only with analytics consent).</li>
            <li>To send you account and transactional emails.</li>
            <li>To meet legal obligations (tax, fraud prevention, audit logs).</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">4. Your rights</h2>
          <p>You can, at any time:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Access and download all your data from <Link href="/account/settings" className="text-violet hover:text-white underline">account settings</Link>.</li>
            <li>Correct any information from your profile page.</li>
            <li>Delete your account, which anonymises PII immediately and removes data within 30 days.</li>
            <li>Withdraw consent for analytics and marketing via the cookie banner.</li>
            <li>Lodge a complaint with your local data protection authority.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">5. Third parties</h2>
          <p>
            We use a small set of sub-processors: Vercel (hosting), Stripe (payments), Supabase (database), and Resend
            (transactional email). All are GDPR-compliant. We never sell your data.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">6. Security</h2>
          <p>
            Passwords are hashed with bcrypt. All traffic is encrypted in transit. Access to production systems is
            audit-logged and limited to a small number of staff.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold mb-3 text-white">7. Contact</h2>
          <p>
            Questions? Email <a href="mailto:privacy@lumina.app" className="text-violet hover:text-white underline">privacy@lumina.app</a>.
          </p>
        </section>
      </div>
    </div>
  );
}
