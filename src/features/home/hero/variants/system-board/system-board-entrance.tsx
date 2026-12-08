"use client";

import { type ReactNode, useEffect, useState } from "react";
import { entrance } from "./illustration/use-illustration-motion";

/** Covers the longest text animation in hero-animations.css. */
const settleAfterMs = 2200;

/**
 * Marks the hero while its first entrance runs. Returning to the page, whether
 * remounted or restored, shows the copy immediately.
 */
export function SystemBoardEntrance({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<"run" | "done">(() =>
    entrance.played ? "done" : "run",
  );

  useEffect(() => {
    if (phase !== "run") return;
    const timer = setTimeout(() => setPhase("done"), settleAfterMs);
    return () => clearTimeout(timer);
  }, [phase]);

  return (
    <section
      aria-labelledby="system-board-title"
      data-enter={phase}
      className="group/hero grid items-center gap-y-12 pb-8 sm:gap-y-14 sm:pt-2 lg:min-h-[min(39rem,calc(100svh-11rem))] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-x-12 lg:pt-0 lg:pb-10 xl:gap-x-16"
    >
      {children}
    </section>
  );
}
