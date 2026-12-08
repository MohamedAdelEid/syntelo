"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { routes } from "@/shared/config/navigation";
import { useLocale } from "@/shared/lib/locale";
import { headerMessages } from "../locales/messages";

export function AnnouncementBar() {
  const { announcement, contact } = headerMessages[useLocale()];

  return (
    <Link
      href={routes.contact}
      prefetch={false}
      data-cursor-label={contact}
      className="group flex min-h-10 w-full items-center justify-center gap-2 bg-brand-teal px-gutter py-2 text-center text-sm leading-snug font-medium text-brand-navy transition-colors hover:bg-brand-teal-hover focus-visible:outline-2 focus-visible:-outline-offset-4 motion-reduce:transition-none"
    >
      <span>{announcement}</span>
      <span className="grid size-4 shrink-0 place-items-center rtl:rotate-180">
        <ArrowRight
          size={15}
          strokeWidth={1.8}
          aria-hidden
          className="motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-0.5 motion-safe:group-focus-visible:translate-x-0.5"
        />
      </span>
    </Link>
  );
}
