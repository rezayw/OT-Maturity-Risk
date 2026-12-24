"use client";

type Point = { label: string; value: number };

const W = 720;
const H = 230;
const PAD_L = 46;
const PAD_R = 26;
const PAD_T = 28;
const PAD_B = 40;

export default function TrendChart({ points }: { points: Point[] }) {
  if (points.length === 0) return null;
  const max = 5;
  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;
  const x = (i: number) =>
    points.length === 1 ? PAD_L + innerW / 2 : PAD_L + (i * innerW) / (points.length - 1);
  const y = (v: number) => PAD_T + innerH - (Math.max(0, Math.min(max, v)) / max) * innerH;

  const line = points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${PAD_L},${y(0)} ${line} ${x(points.length - 1)},${y(0)}`;

  const ticks = [0, 1, 2, 3, 4, 5];
  const step = points.length > 6 ? Math.ceil(points.length / 6) : 1;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Tren skor total">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD_L} y1={y(t)} x2={W - PAD_R} y2={y(t)} stroke="#F1F0EE" strokeWidth={1} />
          <text x={PAD_L - 9} y={y(t) + 4} fontSize={10.5} fill="#A8A29E" textAnchor="end">
            {t}
          </text>
        </g>
      ))}
      <polygon points={area} fill="rgba(15,82,87,0.10)" />
      <polyline points={line} fill="none" stroke="#0F5257" strokeWidth={2.2} strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={`${p.label}-${i}`}>
          <circle cx={x(i)} cy={y(p.value)} r={4} fill="#FFFFFF" stroke="#0F5257" strokeWidth={2} />
          <text
            x={x(i)}
            y={y(p.value) - 11}
            fontSize={11}
            fill="#14181F"
            textAnchor="middle"
            fontWeight={600}
          >
            {p.value.toFixed(2)}
          </text>
          {i % step === 0 && (
            <text x={x(i)} y={H - 16} fontSize={10.5} fill="#A8A29E" textAnchor="middle">
              {p.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
