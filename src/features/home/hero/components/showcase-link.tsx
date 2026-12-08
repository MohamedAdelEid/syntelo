"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { useLocale } from "@/shared/lib/locale";
import { heroDestinations } from "../config/hero";
import { useShowcaseMotion } from "../hooks/use-showcase-motion";
import { heroMessages } from "../locales/messages";

export function ShowcaseLink({ children }: { children: ReactNode }) {
  const link = useRef<HTMLAnchorElement>(null);
  const { showcaseLabel } = heroMessages[useLocale()];
  useShowcaseMotion(link);

  return (
    <Link
      ref={link}
      href={heroDestinations.showcase}
      aria-label={showcaseLabel}
      data-cursor-label={showcaseLabel}
      data-cursor-type="link"
      className="relative isolate inline-block h-[0.94em] w-[1.1em] cursor-pointer align-[-0.16em] [--showcase-middle-blur:clamp(0.85px,0.027em,2.2px)] [--showcase-middle:translateY(23%)_scale(0.88)] [--showcase-rear-blur:clamp(1.4px,0.045em,3.6px)] [--showcase-rear:translateY(45%)_scale(0.76)] focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {children}
    </Link>
  );
}
