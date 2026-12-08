"use client";

import { Fragment } from "react";
import { cn } from "@/shared/lib/cn";
import { useLocale, type Locale } from "@/shared/lib/locale";
import { serviceMessages } from "@/shared/locales/services/messages";
import { heroServiceGroups } from "../config/hero";
import { heroMessages } from "../locales/messages";

type Description = {
  opening: string;
  links: Record<
    (typeof heroServiceGroups)[number]["id"],
    { before: string; label: string; cursorLabel: string }
  >;
  ending: string;
};

export function HeroDescription({
  messages,
  className,
}: {
  messages: Record<Locale, Description>;
  className?: string;
}) {
  const locale = useLocale();
  const description = messages[locale];
  const services = serviceMessages[locale];
  const { backLabel } = heroMessages[locale];

  return (
    <>
      <p
        className={cn(
          "mx-auto mt-7 max-w-[36rem] text-center text-[clamp(1rem,2.5vw,1.25rem)] leading-[1.85] text-balance text-muted-foreground focus-within:transform-none! focus-within:opacity-100! motion-safe:animate-hero-description-arrive md:mt-10 rtl:leading-[1.95] forced-colors:animate-none",
          className,
        )}
      >
        {description.opening}
        {heroServiceGroups.map(({ id }) => {
          const { before, label, cursorLabel } = description.links[id];

          const phraseLead = before.trimStart();

          return (
            <Fragment key={id}>
              {before.slice(0, before.length - phraseLead.length)}
              <span className="contents rtl:inline-block rtl:max-w-full">
                {phraseLead}
                <a
                  id={`hero-link-${id}`}
                  href={`#service-${id}`}
                  data-cursor-label={cursorLabel}
                  data-cursor-type="link"
                  className="relative isolate inline-block max-w-full scroll-mt-28 rounded-md border border-service-link-border px-[0.34em] py-[0.13em] leading-[1.25] font-medium wrap-anywhere text-foreground no-underline before:pointer-events-none before:absolute before:-inset-px before:-z-10 before:rounded-[inherit] before:border before:border-brand-teal/65 before:bg-brand-teal/10 before:opacity-0 focus-visible:outline-2 focus-visible:outline-offset-2 active:before:opacity-100 motion-safe:before:transition-opacity motion-safe:before:duration-240 motion-safe:before:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:active:before:duration-100 rtl:leading-[1.4] forced-colors:before:hidden [@media(pointer:fine)]:hover:before:opacity-100 motion-safe:[@media(pointer:fine)]:hover:before:duration-160"
                >
                  {label}
                </a>
              </span>
            </Fragment>
          );
        })}
        {description.ending}
      </p>
      {heroServiceGroups.map(({ id, categories }) => (
        <section
          key={id}
          id={`service-${id}`}
          aria-labelledby={`service-${id}-heading`}
          tabIndex={-1}
          className="mx-auto mt-5 hidden max-w-sm scroll-mt-[max(7rem,calc(100svh-10rem))] items-baseline justify-between gap-x-4 gap-y-3 rounded-lg border border-border bg-background px-4 py-3 text-start text-sm target:grid target:grid-cols-[1fr_auto] focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <h2
            id={`service-${id}-heading`}
            className="font-medium text-muted-foreground"
          >
            {services.label}
          </h2>
          <a
            href={`#hero-link-${id}`}
            className="flex min-h-6 items-center rounded-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {backLabel}
          </a>
          <ul className="col-span-full grid gap-1 border-t border-border pt-3 font-medium">
            {categories.map((category) => (
              <li key={category}>{services.names[category]}</li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
