"use client";

import { ArrowRight } from "lucide-react";
import * as m from "motion/react-m";
import { MotionLink } from "./motion-link";

const settle = { type: "spring", duration: 0.4, bounce: 0 } as const;

export function SecondaryAction({
  href,
  label,
  cursorLabel,
}: {
  href: string;
  label: string;
  cursorLabel: string;
}) {
  return (
    <MotionLink
      href={href}
      data-cursor-label={cursorLabel}
      data-cursor-type="link"
      data-cursor-color="var(--board-cta-cursor)"
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
      className="inline-flex min-h-11 touch-manipulation items-center gap-2.5 rounded-sm text-base font-semibold text-board-title [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--board-cta-focus)"
    >
      <span className="relative py-1">
        {label}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-px bg-current opacity-20"
        />
        <m.span
          aria-hidden="true"
          data-rule
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-brand-teal rtl:origin-right"
          variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
          transition={settle}
        />
      </span>
      <span aria-hidden="true" className="rtl:-scale-x-100">
        <m.span
          className="block"
          variants={{ rest: { x: 0 }, hover: { x: 5 } }}
          transition={settle}
        >
          <ArrowRight className="size-4.5" strokeWidth={2} />
        </m.span>
      </span>
    </MotionLink>
  );
}
