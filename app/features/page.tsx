import {
  Sparkles,
  Wand2,
  Code2,
  Layers,
  Rocket,
  Palette,
  Bot,
  Lock,
  Workflow,
  Globe,
  GitBranch,
  Gauge,
} from "lucide-react";
import Link from "next/link";

export const metadata = {
  title: "Features",
  description: "Everything Lumina ships out of the box — AI ideation, brand systems, production code, and more.",
};

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI ideation engine",
    body: "Turn vague intent into a positioning statement, audience map, and validated product brief in seconds.",
  },
  {
    icon: Palette,
    title: "Brand systems",
    body: "Auto-generate accessible palettes, type ramps, motion tokens, and a polished asset library.",
  },
  {
    icon: Wand2,
    title: "Visual designer",
    body: "Iterate on flows, screens, and copy in a single canvas. Every change is committed to your repo.",
  },
  {
    icon: Code2,
    title: "Production-grade code",
    body: "Typed React components, Next.js routes, tested helpers — not throwaway prototypes.",
  },
  {
    icon: Layers,
    title: "Component library",
    body: "Reuse a shared system across products. Fork, extend, and version like real engineering.",
  },
  {
    icon: Rocket,
    title: "One-click deploy",
    body: "Push to Vercel, Netlify, or your own infra. Domains, env vars, and previews handled.",
  },
  {
    icon: Bot,
    title: "Agentic workflows",
    body: "Schedule background jobs that monitor users, send digests, or react to product events.",
  },
  {
    icon: Workflow,
    title: "Native integrations",
    body: "Stripe, Supabase, Resend, Slack, Discord, Linear — connect once, use everywhere.",
  },
  {
    icon: GitBranch,
    title: "Git-native",
    body: "Every project is a real GitHub repo with branches, PRs, and reviewable diffs.",
  },
  {
    icon: Gauge,
    title: "Performance baked in",
    body: "Core Web Vitals, edge caching, image optimisation — without configuring webpack.",
  },
  {
    icon: Lock,
    title: "Security & compliance",
    body: "Per-user RLS, audit log, SSO for teams, and a SOC2-ready architecture out of the box.",
  },
  {
    icon: Globe,
    title: "Global by default",
    body: "i18n scaffolding, localised content workflow, and a CDN that serves 200+ regions.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex-1 relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" aria-hidden />
      <div className="relative max-w-7xl mx-auto px-6 py-20 sm:py-28">
        <header className="text-center max-w-3xl mx-auto mb-20 reveal">
          <span className="badge badge-info mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Platform
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Everything you need to <span className="gradient-text">ship a product</span>
          </h1>
          <p className="text-zinc-400 mt-6 text-lg">
            Lumina handles the moving parts — design, engineering, deploy, ops — so you can focus on what makes your
            product different.
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="card group hover:border-violet/30 transition-colors reveal"
                style={{ transitionDelay: `${(i % 3) * 80}ms` }}
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-violet/20 to-indigo/20 flex items-center justify-center mb-4 group-hover:from-violet/30 group-hover:to-indigo/30 transition">
                  <Icon className="w-5 h-5 text-violet" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-zinc-400 text-sm leading-relaxed">{f.body}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-24 text-center reveal">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Ready to see it in action?</h2>
          <p className="text-zinc-400 mb-8 max-w-xl mx-auto">
            Try the interactive demo, or jump straight in and start building.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/demo" className="btn-primary">
              Try the demo
            </Link>
            <Link href="/pricing" className="btn-secondary">
              See pricing
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
