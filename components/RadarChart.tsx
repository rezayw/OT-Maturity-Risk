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
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Radar OT Maturity">
      {grid.map((g) => (
        <polygon key={g.value} points={g.points} fill="none" stroke="#E7E5E4" strokeWidth={1} />
      ))}
      {spokes.map((s, i) => (
        <line key={i} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#E7E5E4" strokeWidth={1} />
      ))}
      {[1, 2, 3, 4, 5].map((v) => (
        <text key={v} x={CX + 4} y={CY - (v / MAX_LEVEL) * R + 4} fontSize={10.5} fill="#A8A29E">
          {v}
        </text>
      ))}
      <polygon points={target} fill="none" stroke="#B45309" strokeWidth={1.8} strokeDasharray="6 4" />
      <polygon points={current} fill="rgba(15,82,87,0.16)" stroke="#0F5257" strokeWidth={2.4} />
      {data.map((d, i) => {
        const p = labelPos(i, n, CX, CY, R + 22);
        const isTop = p.dy < 0;
        const y1 = isTop ? p.y - 6 : p.y + 6;
        return (
          <g key={d.code}>
            <text x={p.x} y={y1} fontSize={13} fontWeight={600} fill="#14181F" textAnchor={p.anchor}>
              {d.short}
            </text>
            <text x={p.x} y={y1 + 13} fontSize={11} fill="#71717A" textAnchor={p.anchor}>
              {d.code} · {d.score.toFixed(2)}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
