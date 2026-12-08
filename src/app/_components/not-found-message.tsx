"use client";

import Link from "next/link";
import { routes } from "@/shared/config/navigation";
import { useLocale, type Locale } from "@/shared/lib/locale";
import ar from "../_locales/ar.json";
import en from "../_locales/en.json";

const messages = { en, ar } satisfies Record<Locale, typeof en>;

export function NotFoundMessage() {
  const { title, homeLink } = messages[useLocale()].notFound;

  return (
    <>
      <h1 className="text-4xl font-semibold tracking-tight text-balance">
        {title}
      </h1>
      <Link href={routes.home} className="underline underline-offset-4">
        {homeLink}
      </Link>
    </>
  );
}
