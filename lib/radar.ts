export const MAX_LEVEL = 5;

export type Ring = { value: number; points: string };

export function polar(
  index: number,
  count: number,
  value: number,
  max: number,
  cx: number,
  cy: number,
  radius: number,
): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
  const r = (value / max) * radius;
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}

export function polygonPoints(
  values: number[],
  max: number,
  cx: number,
  cy: number,
  radius: number,
): string {
  return values
    .map((v, i) => {
      const p = polar(i, values.length, v, max, cx, cy, radius);
      return `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
    })
    .join(" ");
}

export function rings(count: number, max: number, cx: number, cy: number, radius: number): Ring[] {
  const out: Ring[] = [];
  for (let v = 1; v <= max; v++) {
    const pts = polygonPoints(new Array(count).fill(v), max, cx, cy, radius);
    out.push({ value: v, points: pts });
  }
  return out;
}

export function axes(count: number, cx: number, cy: number, radius: number) {
  const out: { x1: number; y1: number; x2: number; y2: number }[] = [];
  for (let i = 0; i < count; i++) {
    const p = polar(i, count, MAX_LEVEL, MAX_LEVEL, cx, cy, radius);
    out.push({ x1: cx, y1: cy, x2: p.x, y2: p.y });
  }
  return out;
}

export function labelPos(index: number, count: number, cx: number, cy: number, radius: number) {
  const p = polar(index, count, MAX_LEVEL, MAX_LEVEL, cx, cy, radius);
  const dx = p.x - cx;
  const dy = p.y - cy;
  const anchor = Math.abs(dx) < radius * 0.25 ? "middle" : dx > 0 ? "start" : "end";
  return { x: p.x, y: p.y, anchor: anchor as "start" | "middle" | "end", dx, dy };
}
