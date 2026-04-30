"use client";

import { useState } from "react";
import { Sparkles, Wand2, Code2, Palette, ArrowRight, Loader2 } from "lucide-react";
import Link from "next/link";

const PROMPTS = [
  "A meditation app for new parents",
  "A booking tool for indie tattoo artists",
  "A community for ex-corporate founders",
  "A weekly newsletter platform with paid tiers",
];

interface DemoOutput {
  brief: string[];
  brand: { palette: string[]; typeface: string };
  screens: string[];
  snippet: string;
}

export default function DemoPage() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<DemoOutput | null>(null);

  function generate() {
    if (!prompt.trim()) return;
    setLoading(true);
    setOutput(null);
    setTimeout(() => {
      setOutput(buildOutput(prompt));
      setLoading(false);
    }, 1800);
  }

  return (
    <div className="flex-1 relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" aria-hidden />
      <div className="relative max-w-6xl mx-auto px-6 py-20 sm:py-28">
        <header className="text-center max-w-3xl mx-auto mb-12 reveal">
          <span className="badge badge-info mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Live demo
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight">
            Type an idea, get a <span className="gradient-text">product</span>
          </h1>
          <p className="text-zinc-400 mt-6 text-lg">
            This is a simulated walk-through of what Lumina does behind the scenes. Real Lumina sessions take 60–90
            seconds and produce a deployable Next.js app.
          </p>
        </header>

        <div className="card max-w-3xl mx-auto reveal">
          <label htmlFor="demo-prompt" className="label">
            Describe what you want to build
          </label>
          <div className="flex gap-2 flex-col sm:flex-row">
            <input
              id="demo-prompt"
              type="text"
              className="input-field flex-1"
              placeholder="A meditation app for new parents…"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generate()}
            />
            <button onClick={generate} disabled={loading || !prompt.trim()} className="btn-primary">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {loading ? "Generating…" : "Generate"}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="text-xs text-zinc-500 mr-1 self-center">Try:</span>
            {PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => setPrompt(p)}
                className="text-xs px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/5 hover:bg-white/10 hover:text-white text-zinc-400 transition"
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Output */}
        <div className="mt-12 grid lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
          <Section title="Product brief" icon={Sparkles}>
            {loading ? (
              <SkeletonLines n={4} />
            ) : output ? (
              <ul className="space-y-2">
                {output.brief.map((b, i) => (
                  <li
                    key={i}
                    className="bg-white/[0.04] border border-white/5 rounded-lg px-4 py-3 text-sm text-zinc-300"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Type an idea above to see your brief.</Empty>
            )}
          </Section>

          <Section title="Brand system" icon={Palette}>
            {loading ? (
              <SkeletonLines n={3} />
            ) : output ? (
              <>
                <div className="grid grid-cols-5 gap-2 mb-4">
                  {output.brand.palette.map((c) => (
                    <div key={c} className="text-center">
                      <div className="w-full aspect-square rounded-lg" style={{ background: c }} />
                      <span className="text-[10px] text-zinc-500 font-mono">{c}</span>
                    </div>
                  ))}
                </div>
                <p className="text-2xl font-semibold tracking-tight">{output.brand.typeface}</p>
                <p className="text-xs text-zinc-500 mt-1">Display + body type ramp</p>
              </>
            ) : (
              <Empty>Brand colours and typography will appear here.</Empty>
            )}
          </Section>

          <Section title="Screens drafted" icon={Wand2}>
            {loading ? (
              <SkeletonLines n={3} />
            ) : output ? (
              <div className="grid grid-cols-3 gap-3">
                {output.screens.map((s) => (
                  <div
                    key={s}
                    className="aspect-[3/4] rounded-lg bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/10 p-3 flex flex-col gap-2"
                  >
                    <div className="h-2 bg-white/10 rounded w-3/4" />
                    <div className="h-2 bg-white/10 rounded w-1/2" />
                    <div className="flex-1 mt-1 rounded bg-violet/20" />
                    <div className="text-[10px] text-zinc-500">{s}</div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty>Screen mockups appear here.</Empty>
            )}
          </Section>

          <Section title="Generated code" icon={Code2}>
            {loading ? (
              <SkeletonLines n={4} />
            ) : output ? (
              <pre className="bg-black/40 rounded-lg p-4 overflow-x-auto text-xs font-mono leading-relaxed text-zinc-300">
                <code>{output.snippet}</code>
              </pre>
            ) : (
              <Empty>Production code preview shows up here.</Empty>
            )}
          </Section>
        </div>

        {output && (
          <div className="mt-16 text-center reveal">
            <h2 className="text-2xl font-bold mb-4">Like what you see?</h2>
            <p className="text-zinc-400 mb-6">Get the real thing — full code, working deploy, components included.</p>
            <Link href="/register" className="btn-primary inline-flex">
              Start building <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof Sparkles;
  children: React.ReactNode;
}) {
  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <Icon className="w-4 h-4 text-violet" />
        <h3 className="font-semibold">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Empty({ children }: { children: React.ReactNode }) {
  return <div className="text-sm text-zinc-500 py-8 text-center">{children}</div>;
}

function SkeletonLines({ n }: { n: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="skeleton h-10 rounded-lg" />
      ))}
    </div>
  );
}

function buildOutput(prompt: string): DemoOutput {
  const lower = prompt.toLowerCase();
  const isCalm = /meditat|sleep|calm|quiet|zen/.test(lower);
  const isCreator = /newsletter|community|creator|paid/.test(lower);
  const isBooking = /book|schedul|tattoo|barber|appointment/.test(lower);

  const palette = isCalm
    ? ["#0F172A", "#4B0082", "#A78BFA", "#E9D5FF", "#F8FAFC"]
    : isBooking
    ? ["#1A1A1A", "#0066FF", "#60A5FA", "#DBEAFE", "#FFFFFF"]
    : ["#0A0A0F", "#EE82EE", "#FB7185", "#FED7AA", "#FFF7ED"];

  return {
    brief: [
      `Audience: ${isCalm ? "28–40, urban, sleep-deprived parents" : isCreator ? "creators with 5–50k subscribers" : "young professionals"}`,
      `Positioning: "${prompt}" with a ${isCalm ? "calm, parental" : "modern, friendly"} tone`,
      `Top objection: ${isCalm ? "time scarcity → 90-second sessions" : "trust → social proof up front"}`,
      `Activation: ${isBooking ? "first booking under 60 seconds" : "first action under 90 seconds"}`,
    ],
    brand: { palette, typeface: isCalm ? "Quietude" : isBooking ? "Booked" : "Bright" },
    screens: ["Onboarding", "Home", "Detail", "Profile", "Settings", "Library"].slice(0, 3),
    snippet: `export function App() {
  return (
    <Layout>
      <Hero title="${prompt.replace(/"/g, "'")}" />
      <PrimaryAction />
    </Layout>
  );
}`,
  };
}
