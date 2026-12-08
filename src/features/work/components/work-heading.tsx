"use client";

import { useLocale } from "@/shared/lib/locale";
import { workMessages } from "../locales/messages";

export function WorkHeading() {
  return (
    <h1 className="mb-8 text-4xl font-bold tracking-tight sm:mb-12 sm:text-6xl">
      {workMessages[useLocale()].heading}
    </h1>
  );
}
