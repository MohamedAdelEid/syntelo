export interface Spring {
  x: number;
  v: number;
  t: number;
}
export const spring = (x = 0): Spring => ({ x, v: 0, t: x });

/** Semi-implicit Euler; returns whether the spring is still moving. */
export function stepSpring(
  s: Spring,
  k: number,
  c: number,
  dt: number,
): boolean {
  const a = -k * (s.x - s.t) - c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
  if (Math.abs(s.v) < 0.002 && Math.abs(s.x - s.t) < 0.002) {
    s.x = s.t;
    s.v = 0;
    return false;
  }
  return true;
}
