import Link from "next/link";
import { Briefcase, Rocket, PenTool, Building2, Code, Camera } from "lucide-react";

export const metadata = {
  title: "Use cases",
  description: "How creators, founders, and freelancers use Lumina to ship faster.",
};

const CASES = [
  {
    icon: Rocket,
    persona: "Indie founders",
    headline: "From idea to revenue in a weekend",
    body: "Validate, design, build, and launch a paid product without hiring a team. Lumina handles design and engineering so you stay in product-market fit conversations with users.",
    metrics: [
      { label: "Avg. time to launch", value: "3 days" },
      { label: "Engineering time saved", value: "92%" },
    ],
  },
  {
    icon: PenTool,
    persona: "Freelance designers",
    headline: "Deliver production code with every project",
    body: "Hand clients a working app, not just Figma files. Win bigger contracts and stop losing margin to agency dev partners.",
    metrics: [
      { label: "Avg. project value uplift", value: "+148%" },
      { label: "Client retention", value: "94%" },
    ],
  },
  {
    icon: Briefcase,
    persona: "Studios & agencies",
    headline: "10× output with the same team",
    body: "Standardise your stack, your design system, and your delivery. Junior staff ship senior-quality work; senior staff stay on the hard problems.",
    metrics: [
      { label: "Concurrent client projects", value: "3.4×" },
      { label: "Margin per project", value: "+62%" },
    ],
  },
  {
    icon: Code,
    persona: "Engineering teams",
    headline: "Internal tools without internal pain",
    body: "Build dashboards, admin panels, and ops tools in hours, not sprints. Self-serve for product teams, no infra babysitting for platform.",
    metrics: [
      { label: "Internal tool TTL", value: "–84%" },
      { label: "Eng tickets per quarter", value: "–47%" },
    ],
  },
  {
    icon: Camera,
    persona: "Creators",
    headline: "A real product, not just a Linktree",
    body: "Launch courses, communities, paid newsletters, and tools your audience actually pays for — without a developer.",
    metrics: [
      { label: "Avg. monthly revenue", value: "$8.2k" },
      { label: "Subscribers → customers", value: "11.3%" },
    ],
  },
  {
    icon: Building2,
    persona: "Enterprise innovation",
    headline: "Move faster than your industry",
    body: "Spin up new product lines and pilot programs without waiting on the platform team. SSO, audit logs, and per-region data residency built in.",
    metrics: [
      { label: "Time to first pilot", value: "9 days" },
      { label: "Roadmap velocity", value: "2.7×" },
    ],
  },
];

export default function UseCasesPage() {
  return (
    <div className="flex-1 relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" aria-hidden />
      <div className="relative max-w-7xl mx-auto px-6 py-20 sm:py-28">
        <header className="text-center max-w-3xl mx-auto mb-20 reveal">
          <span className="badge badge-info mb-4">Built for builders</span>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Who&apos;s shipping with <span className="gradient-text">Lumina</span>
          </h1>
          <p className="text-zinc-400 mt-6 text-lg">
            Creators, founders, agencies, and enterprise teams use Lumina to skip the boilerplate and focus on what
            makes their product different.
          </p>
        </header>

        <div className="space-y-8">
          {CASES.map((c, i) => {
            const Icon = c.icon;
            return (
              <article
                key={c.persona}
                className="card grid lg:grid-cols-12 gap-8 items-center reveal"
                style={{ transitionDelay: `${i * 60}ms` }}
              >
                <div className="lg:col-span-2">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-violet/20 to-neon-blue/20 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-violet" />
                  </div>
                </div>
                <div className="lg:col-span-7">
                  <p className="text-xs uppercase tracking-wider text-violet font-semibold mb-2">{c.persona}</p>
                  <h2 className="text-2xl font-bold mb-3">{c.headline}</h2>
                  <p className="text-zinc-400 leading-relaxed">{c.body}</p>
                </div>
                <div className="lg:col-span-3 grid grid-cols-2 gap-4">
                  {c.metrics.map((m) => (
                    <div key={m.label} className="bg-white/[0.03] border border-white/5 rounded-lg p-3 text-center">
                      <div className="text-xl font-bold gradient-text">{m.value}</div>
                      <div className="text-[11px] text-zinc-500 mt-1">{m.label}</div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-24 text-center reveal">
          <h2 className="text-3xl font-bold mb-4 tracking-tight">Want to see your use case?</h2>
          <p className="text-zinc-400 mb-6 max-w-xl mx-auto">
            Drop us a line — we love seeing what people build with Lumina.
          </p>
          <Link href="/contact" className="btn-primary">
            Get in touch
          </Link>
        </div>
      </div>
    </div>
  );
}
