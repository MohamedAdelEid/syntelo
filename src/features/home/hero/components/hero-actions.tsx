"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/shared/lib/cn";
import { useLocale } from "@/shared/lib/locale";
import { heroDestinations } from "../config/hero";
import { heroMessages } from "../locales/messages";

const destinations = [
  { key: "project", href: heroDestinations.project },
  { key: "work", href: heroDestinations.work },
] as const;

export function HeroActions({ className }: { className?: string }) {
  const { actions } = heroMessages[useLocale()];

  return (
    <div
      className={cn(
        "mx-auto mt-7 grid w-full max-w-72 gap-3 min-[30rem]:max-w-[27rem] min-[30rem]:grid-cols-2 sm:mt-8",
        className,
      )}
    >
      {destinations.map(({ key, href }) => (
        <Link
          key={key}
          href={href}
          data-cursor-label={
            key === "project" ? actions.project.label : actions.work.cursorLabel
          }
          data-cursor-type="link"
          className={cn(
            "relative isolate inline-flex min-h-14 w-full scroll-mt-24 items-center justify-center gap-2 rounded-lg px-5 py-3 text-center text-base leading-snug font-semibold before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:opacity-0 after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:rounded-[inherit] after:opacity-0 hover:before:opacity-100 focus-visible:animate-none! focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--hero-action-focus) active:after:opacity-100 motion-safe:animate-hero-action-arrive motion-safe:before:transition-opacity motion-safe:before:duration-220 motion-safe:before:ease-(--hero-action-ease) motion-safe:after:transition-opacity motion-safe:after:duration-180 motion-safe:after:ease-(--hero-action-ease) motion-safe:active:after:duration-100 forced-colors:animate-none forced-colors:border forced-colors:border-[LinkText] forced-colors:before:hidden forced-colors:after:hidden forced-colors:focus-visible:outline-[Highlight]",
            key === "project"
              ? "bg-brand-teal bg-linear-to-b from-(--hero-action-primary-top) to-(--hero-action-primary-bottom) text-brand-navy before:bg-brand-teal after:bg-(--hero-action-primary-press)"
              : "bg-(--hero-action-secondary) text-foreground before:bg-(--hero-action-secondary-hover) after:bg-(--hero-action-secondary-press) motion-safe:[animation-delay:955ms]",
          )}
        >
          {actions[key].label}
          {key === "work" && (
            <ArrowRight
              aria-hidden="true"
              size={16}
              strokeWidth={1.75}
              className="shrink-0 rtl:-scale-x-100"
            />
          )}
        </Link>
      ))}
    </div>
  );
}
