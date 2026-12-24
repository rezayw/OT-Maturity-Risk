"use client";

import { axes, labelPos, MAX_LEVEL, polygonPoints, rings } from "@/lib/radar";

type Series = { short: string; code: string; score: number; target: number };

const W = 640;
const H = 580;
const CX = W / 2;
const CY = 278;
const R = 176;

export default function RadarChart({ data }: { data: Series[] }) {
  const n = data.length;
  const grid = rings(n, MAX_LEVEL, CX, CY, R);
  const spokes = axes(n, CX, CY, R);
  const current = polygonPoints(data.map((d) => d.score), MAX_LEVEL, CX, CY, R);
  const target = polygonPoints(data.map((d) => d.target), MAX_LEVEL, CX, CY, R);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Radar OT Maturity">
      {grid.map((g) => (
        <polygon key={g.value} points={g.points} fill="none" stroke="#cbd5e1" strokeWidth={1} />
      ))}
      {spokes.map((s, i) => (
        <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#cbd5e1" strokeWidth={1} />
      ))}
      {[1, 2, 3, 4, 5].map((v) => (
        <text
          key={v}
          x={CX + 4}
          y={CY - (v / MAX_LEVEL) * R + 4}
          fontSize={10}
          fill="#94a3b8"
        >
          {v}
        </text>
      ))}
      <polygon
        points={target}
        fill="none"
        stroke="#f59e0b"
        strokeWidth={2}
        strokeDasharray="6 4"
      />
      <polygon
        points={current}
        fill="rgba(30,64,175,0.18)"
        stroke="#1e40af"
        strokeWidth={2.5}
      />
      {data.map((d, i) => {
        const p = labelPos(i, n, CX, CY, R + 22);
        const isTop = p.dy < 0;
        const y1 = isTop ? p.y - 6 : p.y + 6;
        return (
          <g key={d.code}>
            <text x={p.x} y={y1} fontSize={12} fontWeight={600} fill="#0f172a" textAnchor={p.anchor}>
              {d.short}
            </text>
            <text x={p.x} y={y1 + 13} fontSize={10.5} fill="#64748b" textAnchor={p.anchor}>
              {d.code} · {d.score.toFixed(2)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
