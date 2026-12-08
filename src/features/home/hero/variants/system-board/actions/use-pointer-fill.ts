"use client";

import {
  animate,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";

type Point = { x: number; y: number };

/**
 * A circular clip that opens from where the pointer entered and closes toward
 * where it left. It retargets from its current radius, so reversing mid-way
 * never jumps.
 */
export function usePointerFill() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const radius = useMotionValue(0);
  const clipPath = useMotionTemplate`circle(${radius}px at ${x}px ${y}px)`;
  const reduced = useReducedMotion();

  function measure(event: PointerEvent, target: Element) {
    const box = target.getBoundingClientRect();
    const point = { x: event.clientX - box.left, y: event.clientY - box.top };
    const covers = (from: Point) =>
      radius.get() >=
      Math.hypot(
        Math.max(from.x, box.width - from.x),
        Math.max(from.y, box.height - from.y),
      );
    return { box, point, covers };
  }

  function moveTo(point: Point) {
    x.set(point.x);
    y.set(point.y);
  }

  return {
    clipPath,
    open(event: PointerEvent, target: Element) {
      const { box, point } = measure(event, target);
      // A partly open circle keeps its centre, or it would jump.
      if (radius.get() < 1) moveTo(point);
      animate(
        radius,
        Math.hypot(box.width, box.height),
        reduced
          ? { duration: 0 }
          : { type: "spring", duration: 0.55, bounce: 0 },
      );
    },
    close(event: PointerEvent, target: Element) {
      const { point, covers } = measure(event, target);
      // Re-centring is invisible only while both circles cover the surface.
      if (covers({ x: x.get(), y: y.get() }) && covers(point)) moveTo(point);
      animate(
        radius,
        0,
        reduced
          ? { duration: 0 }
          : { duration: 0.34, ease: [0.23, 1, 0.32, 1] },
      );
    },
  };
}
