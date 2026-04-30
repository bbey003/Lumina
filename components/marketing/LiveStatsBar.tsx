"use client";

import { useEffect, useRef, useState } from "react";

interface Stat {
  label: string;
  value: number;
  suffix: string;
  prefix?: string;
}

const STATS: Stat[] = [
  { label: "Products shipped with Lumina", value: 12480, suffix: "+" },
  { label: "Time saved per launch", value: 87, suffix: "%" },
  { label: "Average rating from creators", value: 4.9, suffix: "/5" },
  { label: "Countries", value: 64, suffix: "" },
];

export function LiveStatsBar() {
  const [shown, setShown] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          obs.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={ref} className="py-16 sm:py-20 border-y border-white/5 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className="text-center"
              style={{ animation: shown ? `fadeUp 0.7s ${i * 0.1}s both` : "none" }}
            >
              <div className="text-4xl sm:text-5xl font-bold tracking-tight gradient-text">
                {shown ? <Counter target={s.value} /> : "0"}
                {s.suffix}
              </div>
              <p className="text-sm text-zinc-500 mt-2">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Counter({ target }: { target: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const duration = 1600;
    let raf = 0;
    const step = (ts: number) => {
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(target * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  const display =
    target % 1 === 0 ? Math.round(v).toLocaleString() : v.toFixed(1);
  return <span>{display}</span>;
}
