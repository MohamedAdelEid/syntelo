/**
 * Provisional motion tokens. Values are placeholders until the motion
 * language is defined in a later phase.
 */

export const duration = {
  fast: 0.15,
  base: 0.3,
  slow: 0.6,
} as const;

export const easing = {
  standard: [0.4, 0, 0.2, 1],
  enter: [0, 0, 0.2, 1],
  exit: [0.4, 0, 1, 1],
} as const;

export const stagger = {
  tight: 0.04,
  base: 0.08,
  loose: 0.15,
} as const;

export const spring = {
  gentle: { type: "spring", stiffness: 120, damping: 20 },
  snappy: { type: "spring", stiffness: 300, damping: 30 },
} as const;
