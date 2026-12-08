"use client";

import { ArrowUpRight } from "lucide-react";
import * as m from "motion/react-m";
import { useRef } from "react";
import { MotionLink } from "./motion-link";
import { usePointerFill } from "./use-pointer-fill";

const relay = { type: "spring", duration: 0.45, bounce: 0.15 } as const;

/** The arrow leaves up and forward while its replacement arrives behind it. */
function RelayArrow() {
  return (
    <span
      aria-hidden="true"
      className="relative block size-4.5 shrink-0 overflow-hidden rtl:-scale-x-100"
    >
      <m.span
        className="absolute inset-0"
        variants={{
          rest: { x: "0%", y: "0%" },
          hover: { x: "110%", y: "-110%" },
        }}
        transition={relay}
      >
        <ArrowUpRight className="size-full" strokeWidth={2} />
      </m.span>
      <m.span
        className="absolute inset-0"
        variants={{
          rest: { x: "-110%", y: "110%" },
          hover: { x: "0%", y: "0%" },
        }}
        transition={relay}
      >
        <ArrowUpRight className="size-full" strokeWidth={2} />
      </m.span>
    </span>
  );
}

function Face({ label }: { label: string }) {
  return (
    <span className="flex min-h-14 items-center justify-between gap-8 ps-6 pe-5">
      {label}
      {/* <RelayArrow /> */}
    </span>
  );
}

export function PrimaryAction({
  href,
  label,
}: {
  href: string;
  label: string;
}) {
  const link = useRef<HTMLAnchorElement>(null);
  const fill = usePointerFill();

  return (
    <MotionLink
      ref={link}
      href={href}
      data-cursor-label={label}
      data-cursor-type="link"
      data-cursor-color="var(--board-cta-cursor)"
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", duration: 0.3, bounce: 0.2 }}
      onHoverStart={(event) => {
        if (link.current) fill.open(event, link.current);
      }}
      onHoverEnd={(event) => {
        if (link.current) fill.close(event, link.current);
      }}
      className="relative block touch-manipulation overflow-hidden rounded-md bg-brand-teal bg-linear-to-br from-(--board-cta-light) to-brand-teal to-70% text-base font-semibold text-brand-navy [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--board-cta-focus) forced-colors:border forced-colors:border-[LinkText]"
    >
      <Face label={label} />
      {/* A second face, clipped, so ink and surface change on the same edge. */}
      <m.span
        aria-hidden="true"
        data-fill
        style={{ clipPath: fill.clipPath }}
        className="absolute inset-0 bg-(--board-cta-fill) text-(--board-cta-fill-ink) forced-colors:hidden"
      >
        <Face label={label} />
      </m.span>
    </MotionLink>
  );
}
