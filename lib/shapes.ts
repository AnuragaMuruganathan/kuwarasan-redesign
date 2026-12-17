// Window silhouettes taken from the resort's own architecture. Every outline is
// resampled to the same number of points so CSS can morph one into another.
type P = [number, number];
const N = 96;

function resample(path: P[], corners: P[] = []): string {
  const closed = [...path, path[0]];
  const len = [0];
  for (let i = 1; i < closed.length; i++)
    len.push(len[i - 1] + Math.hypot(closed[i][0] - closed[i - 1][0], closed[i][1] - closed[i - 1][1]));
  const total = len[len.length - 1];
  const out: P[] = [];
  let s = 1;
  for (let i = 0; i < N; i++) {
    const d = (i / N) * total;
    while (len[s] < d) s++;
    const t = (d - len[s - 1]) / (len[s] - len[s - 1] || 1);
    out.push([
      closed[s - 1][0] + (closed[s][0] - closed[s - 1][0]) * t,
      closed[s - 1][1] + (closed[s][1] - closed[s - 1][1]) * t,
    ]);
  }
  for (const c of corners) {
    let b = 0;
    out.forEach((p, i) => {
      if (Math.hypot(p[0] - c[0], p[1] - c[1]) < Math.hypot(out[b][0] - c[0], out[b][1] - c[1])) b = i;
    });
    out[b] = c;
  }
  return `polygon(${out.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(",")})`;
}
const curve = (n: number, f: (t: number) => P) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

const right: P[] = [[100, 100], [0, 100]];
const gable: P[] = [[50, 0], [100, 42], ...right, [0, 42]];
const rect: P[] = [[50, 0], [100, 0], ...right, [0, 0]];
const arch: P[] = [
  ...curve(24, (t) => [50 + 50 * Math.sin((t * Math.PI) / 2), 46 - 46 * Math.cos((t * Math.PI) / 2)]),
  ...right,
  ...curve(24, (t) => [50 - 50 * Math.cos((t * Math.PI) / 2), 46 - 46 * Math.sin((t * Math.PI) / 2)]).slice(0, -1),
];
// the rolling roofline of the main building
const wave = (x: number) => 7 + 6 * Math.sin((x / 100) * Math.PI * 2.6 + 0.5);
const parapet: P[] = [
  ...curve(24, (t) => [50 + 50 * t, wave(50 + 50 * t)]),
  ...right,
  ...curve(24, (t) => [50 * t, wave(50 * t)]).slice(0, -1),
];
// the outline of the main pool, traced from the air
const pool: P[] = curve(120, (t) => {
  const a = t * Math.PI * 2 - Math.PI / 2;
  const r = 1 + 0.035 * Math.sin(a * 3 + 0.6);
  const sq = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.5);
  return [
    Math.min(100, Math.max(0, 50 + 49 * sq(Math.cos(a)) * r)),
    Math.min(100, Math.max(0, 50 + 49 * sq(Math.sin(a)) * r)),
  ] as P;
}).slice(0, -1);

export const SHAPES = {
  gable: resample(gable, gable),
  rect: resample(rect, rect),
  arch: resample(arch, right),
  parapet: resample(parapet, [...right, [100, wave(100)], [0, wave(0)]]),
  pool: resample(pool),
};
export type ShapeName = keyof typeof SHAPES;
