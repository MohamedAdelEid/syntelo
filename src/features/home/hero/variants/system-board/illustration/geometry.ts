/**
 * Isometric geometry for the Syntelo hero illustration.
 *
 * World space: x and y lie on the ground, z points up. The camera is the 2:1
 * dimetric view (azimuth 45°, elevation 30°), so +x runs down-right on screen,
 * +y runs down-left, and the corner with the largest x + y is nearest the
 * viewer. Paint back to front by ascending x + y.
 *
 * Solids are drawn the "hairline" way (after @lucasmarkes/hairline, MIT): a
 * silhouette that is the convex hull of a rounded base ring and a rounded top
 * ring, plus one dim crease along the front of the top face. Vertical corners
 * are never drawn.
 *
 * Everything here is pure and deterministic, so the server and the client
 * produce identical markup (no hydration mismatch).
 */

export type Vec2 = readonly [number, number];
export type Vec3 = readonly [number, number, number];

/** One sample of a rounded outline: a point on the ground plane and its outward normal. */
export interface RingSample {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

const C45 = Math.SQRT1_2;
/** sin(elevation): 0.5 gives the 2:1 view. */
const K = 0.5;
/** cos(elevation). */
export const CE = Math.sqrt(1 - K * K);

/** World units → viewBox units. */
export const SCALE = 1.9;

/** Projects a world point to viewBox coordinates (before the scene offset is applied). */
export function project(x: number, y: number, z: number): [number, number] {
  return [(x - y) * C45 * SCALE, ((x + y) * C45 * K - z * CE) * SCALE];
}

/** How far a vertical lift of `dz` world units moves on screen (negative = up). */
export const liftToScreen = (dz: number) => -dz * CE * SCALE;

/** Rounds to two decimals, so path strings stay short and stable. */
export const r2 = (n: number) => Math.round(n * 100) / 100;

export const clamp = (v: number, a: number, b: number) =>
  v < a ? a : v > b ? b : v;

/** A rounded rectangle on the ground plane, as a ring of samples starting at the back-right corner. */
export function rrect(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  r: number,
  steps = 6,
): RingSample[] {
  const rr = Math.max(0, Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2));
  const corners: Array<[number, number, number]> = [
    [x1 - rr, y0 + rr, -90],
    [x1 - rr, y1 - rr, 0],
    [x0 + rr, y1 - rr, 90],
    [x0 + rr, y0 + rr, 180],
  ];
  const out: RingSample[] = [];
  for (const [cx, cy, a0] of corners) {
    for (let i = 0; i <= steps; i++) {
      const a = ((a0 + (90 * i) / steps) * Math.PI) / 180;
      const nx = Math.cos(a);
      const ny = Math.sin(a);
      out.push({ x: cx + nx * rr, y: cy + ny * rr, nx, ny });
    }
  }
  return out;
}

/** A rounded rectangle given by its centre and half sizes. */
export const rbox = (
  cx: number,
  cy: number,
  hx: number,
  hy: number,
  r: number,
  steps = 6,
) => rrect(cx - hx, cy - hy, cx + hx, cy + hy, r, steps);

/** A circle on the ground plane. */
export function circle(
  cx: number,
  cy: number,
  rad: number,
  steps = 40,
): RingSample[] {
  const out: RingSample[] = [];
  for (let i = 0; i < steps; i++) {
    const a = -Math.PI / 2 + (i / steps) * Math.PI * 2;
    const nx = Math.cos(a);
    const ny = Math.sin(a);
    out.push({ x: cx + nx * rad, y: cy + ny * rad, nx, ny });
  }
  return out;
}

/** A ring shrunk towards its centre by `b` world units (for creases and insets). */
export function inset(ring: RingSample[], b: number): RingSample[] {
  return ring.map((s) => ({
    x: s.x - s.nx * b,
    y: s.y - s.ny * b,
    nx: s.nx,
    ny: s.ny,
  }));
}

/** Whether a sample's normal faces the camera. */
const faces = (s: RingSample) => s.nx + s.ny > 1e-6;

/** The contiguous run of samples that face the camera (a ring's front edge). */
export function frontRun(ring: RingSample[]): RingSample[] {
  const n = ring.length;
  let start = -1;
  for (let i = 0; i < n; i++) {
    if (faces(ring[i]) && !faces(ring[(i - 1 + n) % n])) {
      start = i;
      break;
    }
  }
  if (start < 0) return ring.slice();
  const out: RingSample[] = [];
  for (let k = 0; k < n; k++) {
    const s = ring[(start + k) % n];
    if (!faces(s)) break;
    out.push(s);
  }
  return out;
}

export const ringAt = (ring: RingSample[], z: number) =>
  ring.map((s) => project(s.x, s.y, z));

/** Convex hull of screen points (monotone chain). */
export function hull(points: Vec2[]): Vec2[] {
  const p = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o: Vec2, a: Vec2, b: Vec2) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Vec2[] = [];
  for (const q of p) {
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0
    )
      lower.pop();
    lower.push(q);
  }
  const upper: Vec2[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0
    )
      upper.pop();
    upper.push(q);
  }
  upper.pop();
  lower.pop();
  return lower.concat(upper);
}

export const poly = (pts: readonly Vec2[]) =>
  pts.length
    ? "M" + pts.map((q) => r2(q[0]) + " " + r2(q[1])).join("L") + "Z"
    : "";

export const open = (pts: readonly Vec2[]) =>
  pts.length ? "M" + pts.map((q) => r2(q[0]) + " " + r2(q[1])).join("L") : "";

export const seg = (a: Vec2, b: Vec2) =>
  `M${r2(a[0])} ${r2(a[1])}L${r2(b[0])} ${r2(b[1])}`;

/** The paths of one rounded solid standing from z0 to z1. */
export interface SolidPaths {
  /** Silhouette: hull of base and top rings. Filled with the side tone. */
  sil: string;
  /** Top face, inset by the bevel. Filled with the top tone. */
  top: string;
  /** The dim crease along the front of the top face. */
  crease: string;
}

export function solid(
  ring: RingSample[],
  z0: number,
  z1: number,
  bevel = 1.1,
): SolidPaths {
  const inner = inset(ring, bevel);
  return {
    sil: poly(hull(ringAt(ring, z0).concat(ringAt(ring, z1)))),
    top: poly(ringAt(inner, z1)),
    crease: open(ringAt(frontRun(inner), z1)),
  };
}

/** Screen points of a solid, for bounds and hit areas. */
export const solidPoints = (
  ring: RingSample[],
  z0: number,
  z1: number,
): Vec2[] => ringAt(ring, z0).concat(ringAt(ring, z1));

/**
 * An orthogonal route on the ground, its corners rounded with radius `r`.
 * Returns the projected screen points and their cumulative arc length, so a
 * signal can be placed along it without measuring the DOM.
 */
export function route(
  points: Vec3[],
  r: number,
  steps = 6,
): { pts: Vec2[]; len: number[] } {
  const world: Vec3[] = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1];
    const b = points[i];
    const c = points[i + 1];
    const d1 = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const d2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const rr = Math.min(r, d1 / 2, d2 / 2);
    const u: Vec2 = [(b[0] - a[0]) / d1, (b[1] - a[1]) / d1];
    const v: Vec2 = [(c[0] - b[0]) / d2, (c[1] - b[1]) / d2];
    const p0: Vec2 = [b[0] - u[0] * rr, b[1] - u[1] * rr];
    const p1: Vec2 = [b[0] + v[0] * rr, b[1] + v[1] * rr];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      // quadratic Bézier through the corner: a clean quarter-round for orthogonal turns
      const x =
        (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * b[0] + t * t * p1[0];
      const y =
        (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * b[1] + t * t * p1[1];
      world.push([x, y, b[2]]);
    }
  }
  world.push(points[points.length - 1]);
  const pts = world.map((w) => project(w[0], w[1], w[2]));
  const len = [0];
  for (let i = 1; i < pts.length; i++) {
    len.push(
      len[i - 1] +
        Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]),
    );
  }
  return { pts, len };
}

/** Bounds of a set of screen points. */
export function bounds(points: Vec2[]) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y] of points) {
    if (x < x0) x0 = x;
    if (y < y0) y0 = y;
    if (x > x1) x1 = x;
    if (y > y1) y1 = y;
  }
  return { x0, y0, x1, y1 };
}
