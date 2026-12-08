import type { DestinationId } from "./illustration.types";

/** Keyboard / reading order: a sweep from left to right across the board. */
export const TAB_ORDER = [
  "services",
  "about",
  "insights",
  "work",
] as const satisfies readonly DestinationId[];

/**
 * Motion constants. Values come from the two sources the illustration follows:
 * Hairline's continuous clock (spring k 100 · c 18 · m 1) for anything that
 * follows the pointer, and the "duration 0.5 · bounce 0.2" spring
 * (k ≈ 158 · c ≈ 20) for discrete state changes that must stay interruptible.
 */
export const MOTION = {
  /** Pointer-following spring (parallax, proximity). */
  follow: { k: 100, c: 18 },
  /** State spring (lift, explode) — interruptible, a touch of settle. */
  state: { k: 158, c: 20 },
  /**
   * Idle-weight spring: critically damped and slow (≈1.2s), so the system eases
   * out of its idle drift when touched and settles back into it afterwards,
   * never snapping between the two.
   */
  calm: { k: 26, c: 10.2 },
  /** Minimum ms between renders when only the idle drift moves (≈20fps). */
  idleFrameMs: 46,
  /** Share of the idle drift a chosen structure keeps. */
  idleWhenChosen: 0.15,
  /** Share of the idle parallax sway kept while the pointer is over the board. */
  idleUnderPointer: 0.3,
  /** Max parallax shift in viewBox units at depth 1. */
  parallax: 7,
  /** Proximity lift (world units) for a structure right under the pointer. */
  proximity: 3.2,
  /** Screen radius (viewBox units) of the proximity falloff. */
  proximityRadius: 120,
  /** Signal speed, viewBox units per second. */
  signalSpeed: 260,
  /** Faster signal fired on click. */
  signalSpeedClick: 520,
  /** Idle signal cadence, ms (min, max). */
  idleEvery: [2200, 4200] as const,
  /** Dash length of a signal, as a fraction of its trace. */
  signalLength: 0.16,
};
