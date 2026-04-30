import Link from "next/link";
import { Sparkles, Heart, Compass, Users } from "lucide-react";

export const metadata = {
  title: "About",
  description: "How Lumina Labs came to be and where we're going.",
};

export default function AboutPage() {
  return (
    <div className="flex-1 relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" aria-hidden />
      <div className="relative max-w-4xl mx-auto px-6 py-20 sm:py-28">
        <header className="text-center mb-16 reveal">
          <span className="badge badge-info mb-4">
            <Sparkles className="w-3.5 h-3.5" /> About
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            We&apos;re building the <span className="gradient-text">tools we wished we had</span>
          </h1>
          <p className="text-zinc-400 mt-6 text-lg">
            Lumina Labs is a small team of builders who got tired of watching great ideas die in the gap between
            &quot;I have a vision&quot; and &quot;I have a product.&quot;
          </p>
        </header>

        <section className="prose-invert max-w-none mb-20 reveal">
          <div className="card text-zinc-300 space-y-4 leading-relaxed">
            <p>
              We&apos;ve all been there. A flash of inspiration. A weekend lost to boilerplate. Three weeks of
              configuring auth, payments, and deploys. By the time you ship, the spark is gone and the idea is dead.
            </p>
            <p>
              Lumina exists to close that gap. We turn the boring, repetitive parts of shipping into a single
              conversation, so the work that&apos;s actually yours — the taste, the judgement, the relationships —
              gets all your attention.
            </p>
            <p>
              We believe great products come from people who care, not from people with the biggest engineering teams.
              Our job is to make sure the people who care can ship.
            </p>
          </div>
        </section>

        <section className="mb-20 reveal">
          <h2 className="text-3xl font-bold tracking-tight mb-8">What we believe</h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { icon: Heart, title: "Taste matters", body: "Defaults define what's possible. Ours are picked carefully." },
              { icon: Compass, title: "Speed compounds", body: "Faster cycles mean better products and happier teams." },
              { icon: Users, title: "Builders are everywhere", body: "The best ideas don't come from people with the most resources." },
              { icon: Sparkles, title: "Magic should feel earned", body: "AI is a tool. Your judgement is the product." },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="card">
                  <div className="w-10 h-10 rounded-lg bg-violet/10 flex items-center justify-center mb-3">
                    <Icon className="w-5 h-5 text-violet" />
                  </div>
                  <h3 className="font-semibold mb-2">{p.title}</h3>
                  <p className="text-zinc-400 text-sm">{p.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card text-center reveal">
          <h2 className="text-2xl font-bold mb-3">Want to join us?</h2>
          <p className="text-zinc-400 mb-6 max-w-xl mx-auto">
            We&apos;re a small team and we hire slowly. If you&apos;ve shipped something you&apos;re proud of, we want
            to hear about it.
          </p>
          <Link href="/contact" className="btn-primary inline-flex">
            Say hello
          </Link>
        </section>
      </div>
    </div>
  );
}
