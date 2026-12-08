"use client";

import type { ReactNode } from "react";
import { useLocale, type Locale } from "@/shared/lib/locale";

type Headline = {
  opening: string;
  lead: string;
  action: string;
  subject: string;
  emphasis: string;
};

export function HeroHeadline({
  messages,
  children,
}: {
  messages: Record<Locale, Headline>;
  children?: ReactNode;
}) {
  const { opening, lead, action, subject, emphasis } = messages[useLocale()];

  return (
    <h1
      aria-label={[opening, lead, action, subject, emphasis].join(" ")}
      className="mt-6 text-center text-[clamp(1.5rem,7.85vw,3rem)] leading-[1.06] font-bold tracking-[-0.055em] md:mt-8 md:text-[clamp(2.75rem,6vw,5rem)] md:leading-[1.03] rtl:leading-[1.16] rtl:tracking-normal"
    >
      {opening} <br className="md:hidden" />
      {lead} <br className="hidden md:block" />
      {action} <br className="md:hidden" />
      {children} {subject}
      <br />
      <span className="relative inline-block max-w-full text-balance text-muted-foreground">
        {emphasis}
        <svg
          aria-hidden="true"
          viewBox="0 0 404 28"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 top-full h-[0.32em] w-full overflow-visible"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2 8.60477C176.863 -4.8849 460.933 5.10624 391.199 13.6402C351.431 18.507 175.92 5.82828 181.552 13.6408C187.184 21.4534 256.517 13.6408 281.439 26" />
        </svg>
      </span>
    </h1>
  );
}
