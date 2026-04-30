import Link from "next/link";
import {
  Sparkles,
  ArrowRight,
  Wand2,
  Palette,
  Code2,
  Layers,
  Rocket,
  Zap,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { EarlyAccessForm } from "@/components/marketing/EarlyAccessForm";
import { InteractiveDemoTeaser } from "@/components/marketing/InteractiveDemoTeaser";
import { LiveStatsBar } from "@/components/marketing/LiveStatsBar";

export default function HomePage() {
  return (
    <>
      <Hero />
      <LiveStatsBar />
      <ProductMosaic />
      <FeatureGrid />
      <InteractiveDemoTeaser />
      <UseCaseShowcase />
      <SocialProof />
      <CtaBlock />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 grid-bg" aria-hidden />
      <div
        className="glow-orb top-[-100px] left-[20%] bg-violet/30 animate-float"
        aria-hidden
      />
      <div
        className="glow-orb bottom-[-200px] right-[10%] bg-indigo/40 animate-float"
        style={{ animationDelay: "1s" }}
        aria-hidden
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-24 sm:pt-28 sm:pb-32 relative">
        <div className="text-center max-w-4xl mx-auto">
          <div className="reveal inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet/10 border border-violet/20 text-violet text-xs font-medium">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            <span>Now in public preview · Build 10x faster</span>
          </div>
          <h1 className="reveal reveal-delay-1 mt-6 text-5xl sm:text-7xl font-bold tracking-tight">
            <span className="block text-white">Turn ideas into</span>
            <span className="block gradient-text animate-gradient-shift">polished products.</span>
          </h1>
          <p className="reveal reveal-delay-2 mt-6 text-lg sm:text-xl text-zinc-300 max-w-2xl mx-auto leading-relaxed">
            Lumina is the AI-powered platform that combines ideation, design, and development into one seamless system. Ship real products in days, not months.
          </p>
          <div className="reveal reveal-delay-3 mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register" className="btn-primary text-base px-6 py-3">
              Start free
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link href="/demo" className="btn-secondary text-base px-6 py-3">
              See live demo
            </Link>
          </div>
          <p className="reveal reveal-delay-4 mt-4 text-xs text-zinc-500">
            Free forever for 1 project · No credit card required
          </p>
        </div>

        <div className="reveal reveal-delay-4 mt-20 max-w-5xl mx-auto">
          <ProductPreview />
        </div>
      </div>
    </section>
  );
}

function ProductPreview() {
  return (
    <div className="relative gradient-border rounded-2xl overflow-hidden shadow-2xl shadow-violet/10">
      <div className="bg-ink-soft/80 backdrop-blur p-2">
        <div className="rounded-xl bg-ink/90 overflow-hidden">
          <div className="h-9 flex items-center gap-1.5 px-3 border-b border-white/5 bg-white/[0.02]">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/60" />
            <span className="ml-3 text-[11px] text-zinc-500 font-mono">app.lumina.io / studio</span>
          </div>
          <div className="grid grid-cols-12 min-h-[340px]">
            <div className="col-span-3 border-r border-white/5 p-3 hidden sm:block">
              {["Brand", "Components", "Pages", "AI Studio", "Deploy"].map((item, i) => (
                <div
                  key={item}
                  className={`px-3 py-2 rounded-lg mb-1 text-xs ${
                    i === 3 ? "bg-violet/15 text-white border border-violet/30" : "text-zinc-400"
                  }`}
                >
                  {item}
                </div>
              ))}
            </div>
            <div className="col-span-12 sm:col-span-9 p-6 relative overflow-hidden">
              <div className="space-y-3 max-w-md">
                <div className="flex items-center gap-2 text-xs font-medium text-violet">
                  <Sparkles className="h-3 w-3" aria-hidden /> AI Studio
                </div>
                <div className="text-xl font-semibold text-white">Generate a landing hero</div>
                <div className="space-y-2 text-sm">
                  <div className="px-3 py-2 rounded-lg bg-white/[0.03] border border-white/10 text-zinc-300 font-mono text-xs">
                    "Create a futuristic SaaS hero with a dark gradient and a strong CTA"
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className="aspect-[4/3] rounded-lg border border-white/10 bg-gradient-to-br from-indigo/40 via-violet/20 to-neon-blue/20 relative overflow-hidden"
                      >
                        <div className="absolute inset-3 rounded-md border border-white/10 bg-black/20" />
                        <div className="absolute bottom-2 left-2 right-2 h-2 rounded-full bg-violet/40" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute right-6 bottom-6 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Generated in 1.4s
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductMosaic() {
  const items = [
    { label: "Vercel", style: "from-white/10 to-white/5" },
    { label: "Linear", style: "from-violet/20 to-indigo/10" },
    { label: "Stripe", style: "from-neon-blue/20 to-indigo/10" },
    { label: "OpenAI", style: "from-emerald-500/10 to-violet/10" },
    { label: "Notion", style: "from-zinc-300/10 to-white/5" },
    { label: "Figma", style: "from-violet/20 to-pink-500/10" },
  ];
  return (
    <section className="border-y border-white/5 bg-white/[0.01]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <p className="text-center text-xs uppercase tracking-widest text-zinc-500">
          Built by founders who shipped at
        </p>
        <div className="mt-6 grid grid-cols-3 sm:grid-cols-6 gap-3">
          {items.map((b) => (
            <div
              key={b.label}
              className={`flex items-center justify-center h-12 rounded-lg bg-gradient-to-br ${b.style} border border-white/10 text-zinc-400 text-sm font-medium`}
            >
              {b.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureGrid() {
  const features = [
    {
      icon: Wand2,
      title: "AI Ideation",
      body: "Conversational prompts turn rough notes into structured product specs, brand directions, and roadmaps.",
      span: "md:col-span-2",
    },
    {
      icon: Palette,
      title: "Brand Systems",
      body: "Cohesive color, type, and component sets generated and exportable to Figma or code.",
    },
    {
      icon: Code2,
      title: "Production Code",
      body: "TypeScript, Next.js, and Tailwind output that ships to Vercel without rewrites.",
    },
    {
      icon: Layers,
      title: "Component Library",
      body: "Every primitive is accessible, themable, and dark-mode ready out of the box.",
    },
    {
      icon: Rocket,
      title: "One-click Deploy",
      body: "Connect your GitHub or push to Vercel with a single command. Live URLs in seconds.",
      span: "md:col-span-2",
    },
  ];

  return (
    <section className="section-pad">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="reveal max-w-2xl">
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
            One platform. <span className="gradient-text">Every layer.</span>
          </h2>
          <p className="mt-4 text-lg text-zinc-400">
            Stop juggling ten tools. Lumina handles ideation, brand, code, and deployment in a single, beautifully fast workspace.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, body, span }, i) => (
            <div
              key={title}
              className={`reveal reveal-delay-${(i % 4) + 1} card group hover:bg-white/[0.05] transition ${span ?? ""}`}
            >
              <div className="h-10 w-10 rounded-lg bg-violet/15 border border-violet/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Icon className="h-5 w-5 text-violet" aria-hidden />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">{title}</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function UseCaseShowcase() {
  const cases = [
    { tag: "Founders", title: "Validate ideas before you write a line of code", icon: Rocket },
    { tag: "Creators", title: "Spin up brand kits and storefronts in an afternoon", icon: Palette },
    { tag: "Freelancers", title: "Deliver client work 5x faster with AI handoffs", icon: Zap },
  ];
  return (
    <section className="section-pad relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="reveal flex items-end justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Built for builders.
            </h2>
            <p className="mt-3 text-zinc-400 max-w-xl">
              Whether you're shipping your first idea or your fiftieth.
            </p>
          </div>
          <Link href="/use-cases" className="btn-ghost text-sm">
            All use cases <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div className="mt-10 grid md:grid-cols-3 gap-4">
          {cases.map(({ tag, title, icon: Icon }, i) => (
            <Link
              href="/use-cases"
              key={tag}
              className={`reveal reveal-delay-${i + 1} group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-white/[0.04] to-white/[0.01] border border-white/10 hover:border-violet/40 transition`}
            >
              <Icon className="h-8 w-8 text-violet" aria-hidden />
              <div className="mt-6 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {tag}
              </div>
              <h3 className="mt-2 text-xl font-semibold text-white">{title}</h3>
              <ArrowRight className="absolute right-5 bottom-5 h-5 w-5 text-violet opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" aria-hidden />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function SocialProof() {
  const quotes = [
    {
      q: "Lumina compressed our launch timeline from 12 weeks to 9 days. The team was speechless.",
      a: "Maya O.",
      r: "Founder, Loop Studio",
    },
    {
      q: "Finally, an AI tool that actually outputs production code. We ship every feature through it now.",
      a: "Jordan K.",
      r: "Lead Engineer, Foundr.io",
    },
    {
      q: "It's like having a senior designer, dev, and PM in one tab. Zero context switching.",
      a: "Priya R.",
      r: "Independent Creator",
    },
  ];
  return (
    <section className="section-pad">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="reveal text-center max-w-2xl mx-auto">
          <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight">
            Loved by 12,000+ builders.
          </h2>
          <p className="mt-3 text-zinc-400">
            From solo creators to YC-backed startups — Lumina is shipping real revenue.
          </p>
        </div>
        <div className="mt-12 grid md:grid-cols-3 gap-4">
          {quotes.map(({ q, a, r }, i) => (
            <figure key={a} className={`reveal reveal-delay-${i + 1} card`}>
              <ShieldCheck className="h-5 w-5 text-violet" aria-hidden />
              <blockquote className="mt-4 text-zinc-200 leading-relaxed">"{q}"</blockquote>
              <figcaption className="mt-5 pt-5 border-t border-white/5">
                <div className="text-sm font-medium text-white">{a}</div>
                <div className="text-xs text-zinc-500">{r}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaBlock() {
  return (
    <section className="section-pad">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="reveal relative overflow-hidden rounded-3xl gradient-border p-10 sm:p-14 text-center bg-gradient-to-br from-indigo/20 via-violet/10 to-transparent">
          <div className="glow-orb top-[-100px] left-[20%] bg-violet/30" aria-hidden />
          <TrendingUp className="h-10 w-10 mx-auto text-violet" aria-hidden />
          <h2 className="mt-4 text-3xl sm:text-5xl font-bold tracking-tight text-white max-w-2xl mx-auto">
            Ready to ship something <span className="gradient-text">unmistakable?</span>
          </h2>
          <p className="mt-4 text-zinc-300 max-w-lg mx-auto">
            Join the early-access list — limited spots in our hands-on onboarding.
          </p>
          <div className="mt-8 max-w-md mx-auto">
            <EarlyAccessForm />
          </div>
        </div>
      </div>
    </section>
  );
}
