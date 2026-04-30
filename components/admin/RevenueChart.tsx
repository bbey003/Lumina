"use client";

import { formatPrice } from "@/lib/plans";

export function RevenueChart({ data }: { data: { date: string; cents: number }[] }) {
  if (data.length === 0) return null;
  const max = Math.max(1, ...data.map((d) => d.cents));
  const total = data.reduce((s, d) => s + d.cents, 0);
  const width = 720;
  const height = 200;
  const padX = 16;
  const padY = 16;
  const stepX = (width - padX * 2) / Math.max(1, data.length - 1);

  const points = data
    .map((d, i) => {
      const x = padX + i * stepX;
      const y = height - padY - ((height - padY * 2) * d.cents) / max;
      return `${x},${y}`;
    })
    .join(" ");

  const areaPath = `M${padX},${height - padY} L${points
    .split(" ")
    .join(" L")} L${padX + (data.length - 1) * stepX},${height - padY} Z`;

  return (
    <div className="card">
      <div className="flex items-baseline justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-lg font-semibold">Revenue (last {data.length} days)</h2>
        <div className="text-2xl font-bold gradient-text">{formatPrice(total)}</div>
      </div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full" preserveAspectRatio="none" role="img" aria-label="Daily revenue chart">
          <defs>
            <linearGradient id="rev-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(238, 130, 238, 0.4)" />
              <stop offset="100%" stopColor="rgba(238, 130, 238, 0.0)" />
            </linearGradient>
            <linearGradient id="rev-stroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#EE82EE" />
              <stop offset="100%" stopColor="#0066FF" />
            </linearGradient>
          </defs>
          {/* Gridlines */}
          {[0.25, 0.5, 0.75].map((p) => (
            <line
              key={p}
              x1={padX}
              x2={width - padX}
              y1={padY + (height - padY * 2) * p}
              y2={padY + (height - padY * 2) * p}
              stroke="rgba(255,255,255,0.05)"
              strokeWidth={1}
            />
          ))}
          <path d={areaPath} fill="url(#rev-fill)" />
          <polyline points={points} fill="none" stroke="url(#rev-stroke)" strokeWidth={2} strokeLinejoin="round" />
        </svg>
      </div>
      <div className="flex justify-between text-[10px] text-zinc-500 mt-2 font-mono">
        <span>{data[0]?.date.slice(5)}</span>
        <span>{data[Math.floor(data.length / 2)]?.date.slice(5)}</span>
        <span>{data[data.length - 1]?.date.slice(5)}</span>
      </div>
    </div>
  );
}
