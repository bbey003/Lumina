"use client";

import { useEffect, useState } from "react";
import { Sparkles, Wand2, Code2, Palette, ArrowRight } from "lucide-react";

interface DemoStage {
  label: string;
  icon: typeof Sparkles;
  caption: string;
  detail: string;
}

const STAGES: DemoStage[] = [
  {
    label: "Ideation",
    icon: Sparkles,
    caption: "A meditation app for parents",
    detail: "Generating positioning, audience and product brief…",
  },
  {
    label: "Brand",
    icon: Palette,
    caption: "Soft, calming, trustworthy",
    detail: "Composing palette, typography and motion language…",
  },
  {
    label: "Design",
    icon: Wand2,
    caption: "Onboarding, dashboard, library",
    detail: "Drafting screens, components and microcopy in real time…",
  },
  {
    label: "Code",
    icon: Code2,
    caption: "Production-ready Next.js",
    detail: "Compiling typed components, routes and a deploy preview…",
  },
];

export function InteractiveDemoTeaser() {
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const tick = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setActive((a) => (a + 1) % STAGES.length);
          return 0;
        }
        return p + 2;
      });
    }, 80);
    return () => clearInterval(tick);
  }, []);

  return (
    <section className="section-pad relative">
      <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" aria-hidden />
      <div className="relative max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 reveal">
          <span className="badge badge-info mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Live preview
          </span>
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
            Watch an idea become a <span className="gradient-text">finished product</span>
          </h2>
          <p className="text-zinc-400 max-w-2xl mx-auto mt-4 text-lg">
            Lumina runs ideation, brand, design and code in a single pipeline. Here&apos;s what
            happens behind the scenes when you describe what you want to build.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 reveal reveal-delay-1">
          {/* Stage rail */}
          <ol className="lg:col-span-4 space-y-2" aria-label="Demo pipeline stages">
            {STAGES.map((s, i) => {
              const Icon = s.icon;
              const isActive = i === active;
              return (
                <li key={s.label}>
                  <button
                    onClick={() => {
                      setActive(i);
                      setProgress(0);
                    }}
                    className={`w-full text-left rounded-xl p-4 transition border ${
                      isActive
                        ? "bg-violet/10 border-violet/40 shadow-lg shadow-violet/10"
                        : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04]"
                    }`}
                    aria-pressed={isActive}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          isActive
                            ? "bg-gradient-to-br from-violet to-indigo text-white"
                            : "bg-white/5 text-zinc-400"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{s.label}</span>
                          <span className="text-xs text-zinc-500">0{i + 1}</span>
                        </div>
                        <p className="text-sm text-zinc-500 truncate">{s.caption}</p>
                      </div>
                    </div>
                    {isActive && (
                      <div className="mt-3 h-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-violet to-neon-blue rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ol>

          {/* Stage display */}
          <div className="lg:col-span-8 gradient-border rounded-2xl p-8 min-h-[420px] relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-violet/20 blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Generating · Stage {active + 1} of {STAGES.length}
              </div>

              <h3 className="text-2xl font-semibold mb-2">{STAGES[active].label}</h3>
              <p className="text-zinc-400 mb-8">{STAGES[active].detail}</p>

              {/* Stage-specific visualization */}
              <StageVisual stage={active} />

              <div className="mt-8 flex items-center justify-between text-sm text-zinc-500">
                <span>{STAGES[active].caption}</span>
                <a
                  href="/demo"
                  className="inline-flex items-center gap-1 text-violet hover:text-white transition"
                >
                  Try the full demo <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StageVisual({ stage }: { stage: number }) {
  if (stage === 0) {
    return (
      <div className="space-y-3">
        {[
          "Calm-first product for new parents (0–3y)",
          "Audience: 28–40, urban, sleep-deprived",
          "Positioning: 'Five quiet minutes, anywhere'",
          "Top objection: time scarcity → 90-second sessions",
        ].map((line, i) => (
          <div
            key={i}
            className="bg-white/[0.04] border border-white/5 rounded-lg px-4 py-3 text-sm text-zinc-300"
            style={{ animation: `fadeUp 0.6s ${i * 0.12}s both` }}
          >
            {line}
          </div>
        ))}
      </div>
    );
  }
  if (stage === 1) {
    return (
      <div>
        <div className="grid grid-cols-5 gap-2 mb-4">
          {["#0F172A", "#4B0082", "#A78BFA", "#E9D5FF", "#F8FAFC"].map((c, i) => (
            <div key={c} className="flex flex-col items-center gap-2" style={{ animation: `fadeUp 0.5s ${i * 0.08}s both` }}>
              <div className="w-full aspect-square rounded-lg" style={{ background: c }} />
              <span className="text-[10px] text-zinc-500 font-mono">{c}</span>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <p className="text-3xl font-display tracking-tight">Quietude</p>
          <p className="text-sm text-zinc-400">Inter / Display / 600 — calm, modern, parental</p>
        </div>
      </div>
    );
  }
  if (stage === 2) {
    return (
      <div className="grid grid-cols-3 gap-3">
        {["Onboarding", "Dashboard", "Library"].map((s, i) => (
          <div
            key={s}
            className="aspect-[3/4] rounded-lg bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/10 p-3 flex flex-col gap-2"
            style={{ animation: `scaleIn 0.5s ${i * 0.1}s both` }}
          >
            <div className="h-2 bg-white/10 rounded w-3/4" />
            <div className="h-2 bg-white/10 rounded w-1/2" />
            <div className="flex-1 mt-2 rounded bg-violet/20" />
            <div className="text-[10px] text-zinc-500 mt-1">{s}</div>
          </div>
        ))}
      </div>
    );
  }
  // stage 3 — code
  return (
    <pre className="bg-black/40 rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed">
      <code>
        <span className="text-violet">export</span> <span className="text-neon-glow">function</span>{" "}
        <span className="text-yellow-300">Quietude</span>() {`{`}
        {"\n  "}<span className="text-zinc-500">// auto-generated by Lumina</span>
        {"\n  "}<span className="text-violet">return</span> (
        {"\n    "}{"<"}<span className="text-emerald-300">SessionCard</span>
        {"\n      "}<span className="text-yellow-300">duration</span>={`{90}`}
        {"\n      "}<span className="text-yellow-300">mood</span>=<span className="text-emerald-200">&quot;calm&quot;</span>
        {"\n    "}/{">"}
        {"\n  "});
        {"\n"}{`}`}
      </code>
    </pre>
  );
}
