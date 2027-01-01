/** Shapes for a toy world, modelled in code: soft, round, and coloured point by point. */

export type Vec = [number, number, number];
/** Column by column, as WebGL wants it. */
export type Mat = number[];

export const mul = (a: Mat, b: Mat): Mat => {
  const out = new Array<number>(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return out;
};
export const move = (x: number, y: number, z: number): Mat => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
export const size = (x: number, y = x, z = x): Mat => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1];
export const turnX = (a: number): Mat => [1, 0, 0, 0, 0, Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1];
export const turnY = (a: number): Mat => [Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, 0, 0, 0, 1];
export const turnZ = (a: number): Mat => [Math.cos(a), Math.sin(a), 0, 0, -Math.sin(a), Math.cos(a), 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export const chain = (...all: Mat[]): Mat => all.reduce(mul);

/** x y z, normal, colour, shade, letter's u v and number. */
export const STRIDE = 13;

const light = (c: number) => (c / 255) ** 2.2;
const rgb = (hex: string): Vec => [1, 3, 5].map((i) => light(parseInt(hex.slice(i, i + 2), 16))) as Vec;

interface Paint {
  color: string;
  /** How dark it gets towards its foot, as if light hardly reached there. */
  foot?: number;
  /** Brighter than any light on it: windows, flames. */
  glow?: boolean;
}

/** A lump of clay that grows as shapes are added to it. */
export class Clay {
  readonly points: number[] = [];

  private add(corners: { at: Vec; n: Vec; uv?: [number, number, number] }[], m: Mat, { color, foot = 0, glow }: Paint, low: number, high: number) {
    const c = rgb(color);
    const flat = (i: number): typeof corners => {
      // Every triangle faces outwards, whichever way round its shape was made.
      const [p, q, r] = corners.slice(i, i + 3);
      const [u, v] = [q, r].map((o) => o.at.map((n, k) => n - p.at[k]));
      const out = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const facing = [0, 1, 2].reduce((sum, k) => sum + out[k] * (p.n[k] + q.n[k] + r.n[k]), 0);
      return facing < 0 ? [p, r, q] : [p, q, r];
    };
    for (const { at: [x, y, z], n: [a, b, d], uv } of [...flat(0), ...flat(3)]) {
      // Normals lean the other way when a shape is squashed.
      const sq = [0, 4, 8].map((i) => m[i] ** 2 + m[i + 1] ** 2 + m[i + 2] ** 2);
      const n = [0, 1, 2].map((i) => (m[i] * a) / sq[0] + (m[4 + i] * b) / sq[1] + (m[8 + i] * d) / sq[2]);
      const l = Math.hypot(...n) || 1;
      const shade = glow ? 2 : 1 - foot * (1 - (y - low) / (high - low || 1)) ** 2;
      this.points.push(
        m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14],
        n[0] / l, n[1] / l, n[2] / l, ...c, shade, ...(uv ?? [0, 0, -1]),
      );
    }
  }

  private grid(rows: { at: Vec; n: Vec; uv?: [number, number, number] }[][], m: Mat, paint: Paint) {
    const ys = rows.flat().map((p) => p.at[1]);
    const [low, high] = [Math.min(...ys), Math.max(...ys)];
    for (let i = 0; i + 1 < rows.length; i++) {
      for (let j = 0; j + 1 < rows[i].length; j++) {
        const [a, b, c, d] = [rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]];
        this.add([a, b, c, a, c, d], m, paint, low, high);
      }
    }
    return this;
  }

  /** Turned on a potter's wheel: an outline of [out, up] from the foot to the top. */
  turned(outline: [number, number][], m: Mat, paint: Paint, around = 22) {
    const rows = outline.map(([r, y], i) => {
      const [r0, y0] = outline[Math.max(0, i - 1)];
      const [r1, y1] = outline[Math.min(outline.length - 1, i + 1)];
      const l = Math.hypot(r1 - r0, y1 - y0) || 1;
      const [nr, ny] = [(y1 - y0) / l, -(r1 - r0) / l];
      return Array.from({ length: around + 1 }, (_, j) => {
        const a = (j / around) * Math.PI * 2;
        return { at: [Math.cos(a) * r, y, Math.sin(a) * r] as Vec, n: [Math.cos(a) * nr, ny, Math.sin(a) * nr] as Vec };
      });
    });
    return this.grid(rows, m, paint);
  }

  ball(m: Mat, paint: Paint, around = 22) {
    const steps = Math.round(around * 0.6);
    const outline = Array.from({ length: steps + 1 }, (_, i) => {
      const a = (i / steps - 0.5) * Math.PI;
      return [Math.max(0, Math.cos(a)), Math.sin(a)] as [number, number];
    });
    return this.turned(outline, m, paint, around);
  }

  /** A post or cone: `low` and `high` are how thick it is at each end. Its edges are always rounded. */
  post(low: number, high: number, tall: number, m: Mat, paint: Paint, around = 18) {
    const e = Math.min(tall * 0.2, Math.max(low, high) * 0.35);
    const arc = [0, 0.25, 0.5, 0.75, 1].map((t) => t * (Math.PI / 2));
    const foot = arc.map((a) => [Math.max(0, low - e + Math.sin(a) * e), e - Math.cos(a) * e] as [number, number]);
    const top = arc.map((a) => [Math.max(0, high - Math.min(e, high) + Math.cos(a) * Math.min(e, high)), tall - e + Math.sin(a) * e] as [number, number]);
    return this.turned([[0, 0], ...foot, ...top, [0, tall]], m, paint, around);
  }

  /** A box with soft corners, from -1 to 1. `letter` goes on its front. */
  box(half: Vec, round: number, m: Mat, paint: Paint, letter = -1) {
    const steps = 8;
    const faces: [Vec, Vec, Vec][] = [
      [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
      [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
      [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
    ];
    const inner = half.map((h) => h - round);
    faces.forEach(([out, right, up], face) => {
      const rows = Array.from({ length: steps + 1 }, (_, i) =>
        Array.from({ length: steps + 1 }, (_, j) => {
          const [u, v] = [(j / steps) * 2 - 1, (i / steps) * 2 - 1];
          const p = [0, 1, 2].map((k) => (out[k] + right[k] * u + up[k] * v) * half[k]);
          const core = p.map((c, k) => Math.max(-inner[k], Math.min(inner[k], c)));
          const d = p.map((c, k) => c - core[k]);
          const l = Math.hypot(...d) || 1;
          const n = d.map((c) => c / l) as Vec;
          return { at: core.map((c, k) => c + n[k] * round) as Vec, n, uv: [(u + 1) / 2, (v + 1) / 2, face === 0 ? letter : -1] as [number, number, number] };
        }),
      );
      const ys = [-half[1], half[1]];
      for (let i = 0; i < steps; i++) for (let j = 0; j < steps; j++) {
        const [a, b, c, d] = [rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]];
        this.add([a, b, c, a, c, d], m, paint, ys[0], ys[1]);
      }
    });
    return this;
  }

  /** A flat hoop, like a toy planet's. */
  hoop(far: number, wide: number, thick: number, m: Mat, paint: Paint) {
    const rows = Array.from({ length: 15 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      // Squarer than an oval, so that its top is a band rather than an edge.
      const s = (v: number) => Math.sign(v) * Math.abs(v) ** 0.7;
      const [x, y] = [s(Math.cos(a)), s(Math.sin(a))];
      const l = Math.hypot(x / wide, y / thick) || 1;
      return Array.from({ length: 97 }, (_, j) => {
        const b = (j / 96) * Math.PI * 2;
        const r = far + x * wide;
        const nr = x / wide / l;
        return { at: [Math.cos(b) * r, y * thick, Math.sin(b) * r] as Vec, n: [Math.cos(b) * nr, y / thick / l, Math.sin(b) * nr] as Vec };
      });
    });
    return this.grid(rows, m, paint);
  }
}
