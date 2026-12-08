/**
 * Idle choreography: what the system does when nobody touches it.
 *
 * Pure functions of time. Every structure gets its own periods and phases, so
 * the left, centre and right clusters never move in step, and nothing moves
 * far (at most ~2 world units ≈ 3px). Bases and trays stay on the board; only
 * what floats, floats.
 *
 *   core      tiers breathe apart from the base up, the top tier lagging the middle
 *   services  base still · module plate drifts a little · top plate floats more
 *   work      upper surface oscillates · lower surface answers with a lighter counter-motion
 *   insights  column heights ripple in a slow wave, left to right, like a live chart
 *   global    a very slow sway of the depth parallax, so the whole board feels held, not printed
 *
 * The engine scales all of it by a per-structure "calm" weight, so chosen
 * structures hold still and everything eases in and out of the idle state.
 */

import type { DestinationId } from "./illustration.types";

const TAU = Math.PI * 2;
/** sin with a period in seconds and a phase in radians. */
const osc = (t: number, period: number, phase = 0) =>
  Math.sin((TAU * t) / period + phase);
/** 0 → 1 → 0 over a period: separation that never closes a gap. */
const breathe = (t: number, period: number, phase = 0) =>
  (1 - Math.cos((TAU * t) / period + phase)) / 2;

export interface AmbientFrame {
  /** World-unit vertical offsets for each layer of each structure (same order as the scene's layers). */
  layers: Record<DestinationId, number[]>;
  /** Height deltas (world units) for the Insights columns. */
  columns: number[];
  /** Slow sway of the parallax, in the same normalised units as the pointer (-1…1). */
  px: number;
  py: number;
  /** Opacity dip (0…1) of the three registration-mark sets. */
  marks: [number, number, number];
  /** Flow phase, 0…1 per cycle, for the points streaming along the connections. */
  flow: number;
  /** The port's pulse: ring scale and opacity, and the source's opacity. */
  pulse: { scale: number; ring: number; source: number };
}

/** Number of Insights columns; kept in step with scene.ts. */
const COLUMNS = 5;

/** Allocates once; `ambientAt` writes into it every frame. */
export function createAmbientFrame(): AmbientFrame {
  return {
    layers: {
      about: [0, 0, 0],
      services: [0, 0, 0],
      work: [0, 0],
      insights: [0],
    },
    columns: new Array(COLUMNS).fill(0),
    px: 0,
    py: 0,
    marks: [0, 0, 0],
    flow: 0,
    pulse: { scale: 1, ring: 0, source: 1 },
  };
}

/** Writes the idle pose at time `t` (seconds) into `f`. */
export function ambientAt(t: number, f: AmbientFrame): AmbientFrame {
  // centre — a slow inhale: the middle tier lifts, the top tier follows a beat later
  const core = f.layers.about;
  core[1] = 0.55 * breathe(t, 6.8);
  core[2] = 1.15 * breathe(t, 6.8, -0.5);

  // left — base anchored; modules drift; the interface plate floats on its own rhythm
  const sv = f.layers.services;
  sv[1] = 0.6 * osc(t, 7.4, 0.4);
  sv[2] = 1.4 * osc(t, 5.9, 1.3) + 0.3 * osc(t, 9.7, 0.2);

  // right — the mobile surface leads; the desktop surface answers, lighter and opposite
  const wk = f.layers.work;
  const lead = osc(t, 5.3, 2.1);
  wk[1] = 1.7 * lead + 0.35 * osc(t, 8.9, 0.7);
  wk[0] = -0.6 * lead;

  // bottom — a ripple travelling across the columns
  for (let i = 0; i < COLUMNS; i++) f.columns[i] = 1.4 * osc(t, 4.6, -i * 0.62);

  // global — the camera's attention drifts, very slowly
  f.px = 0.24 * osc(t, 17.5) + 0.06 * osc(t, 7.1, 1);
  f.py = 0.16 * osc(t, 13.3, 1.1);

  // details — marks breathe out of step; points stream outward from the core
  for (let i = 0; i < 3; i++) f.marks[i] = breathe(t, 9, (i * TAU) / 3);
  f.flow = (t / 2.6) % 1;

  // the port emits every 4.2s: the ring widens and fades over the first half,
  // the source dims briefly as it leaves, then everything rests
  const p = (t % 4.2) / 4.2;
  const k = Math.min(1, p / 0.55);
  const out = 1 - (1 - k) * (1 - k);
  f.pulse.scale = 0.9 + 1.5 * out;
  f.pulse.ring = p < 0.55 ? 0.75 * Math.min(1, k / 0.08) * (1 - out) : 0;
  f.pulse.source = 1 - 0.45 * Math.max(0, 1 - Math.abs(p - 0.1) / 0.12);
  return f;
}
