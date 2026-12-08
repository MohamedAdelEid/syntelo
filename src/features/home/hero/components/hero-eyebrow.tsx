"use client";

import { useRef } from "react";
import { cn } from "@/shared/lib/cn";
import { useLocale } from "@/shared/lib/locale";
import { useEyebrowMotion } from "../hooks/use-eyebrow-motion";
import { heroMessages } from "../locales/messages";

/** Designs restyle the surface through class slots; behavior stays shared. */
export function HeroEyebrow({
  className,
  pillClassName,
  rowClassName,
}: {
  className?: string;
  pillClassName?: string;
  rowClassName?: string;
}) {
  const { messages, pauseLabel } = heroMessages[useLocale()].eyebrow;
  const pill = useRef<HTMLButtonElement>(null);
  const userPaused = useRef(false);
  useEyebrowMotion(pill, messages, userPaused);

  return (
    <div
      className={cn("@container grid min-h-12 place-items-center", className)}
    >
      <span className="sr-only">{messages[0]}</span>
      <button
        ref={pill}
        type="button"
        disabled
        aria-label={pauseLabel}
        aria-pressed={false}
        className={cn(
          "relative grid max-w-full cursor-pointer place-items-center overflow-hidden rounded-xl bg-eyebrow-background text-label text-foreground [contain:layout] focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-auto",
          pillClassName,
        )}
      >
        {messages.map((message) => (
          <span
            key={message}
            data-eyebrow-row
            aria-hidden
            className={cn(
              "invisible absolute top-1/2 left-1/2 flex w-max max-w-[100cqi] -translate-1/2 items-center gap-2 px-3.5 py-2 text-start first:visible first:relative first:top-auto first:left-auto first:translate-none",
              rowClassName,
            )}
          >
            <span className="size-1.5 shrink-0 rounded-full bg-brand-teal" />
            <span className="min-w-0 wrap-anywhere">{message}</span>
          </span>
        ))}
      </button>
    </div>
  );
}
