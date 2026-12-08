"use client";

import { type CSSProperties, Fragment } from "react";
import { cn } from "@/shared/lib/cn";
import { useLocale } from "@/shared/lib/locale";
import { HeadlineUnderline } from "./headline-underline";
import { systemBoardMessages } from "./locales/messages";

const word =
  "inline-block group-data-[enter=run]/hero:motion-safe:animate-board-word forced-colors:animate-none";

/** Word delays close up along the line; the accented word waits a beat. */
const wordDelay = (index: number, pause = 0) =>
  ({
    "--word-delay": `${780 + Math.round(70 * Math.sqrt(index)) + pause}ms`,
  }) as CSSProperties;

export function SystemBoardCopy() {
  const { headline, description } = systemBoardMessages[useLocale()];
  const words = headline.before.split(" ");

  return (
    <>
      <h1
        id="system-board-title"
        className="mt-4 max-w-[7.6em] font-display text-display text-board-title rtl:max-w-[5.8em]"
      >
        {words.map((text, index) => (
          <Fragment key={`${index}-${text}`}>
            <span className={word} style={wordDelay(index)}>
              {text}
            </span>{" "}
          </Fragment>
        ))}
        <span
          data-accent
          className={cn(word, "relative whitespace-nowrap")}
          style={wordDelay(words.length, 60)}
        >
          {headline.accent}
          <HeadlineUnderline />
        </span>
      </h1>
      <p className="mt-7 max-w-[31rem] text-lead text-pretty text-muted-foreground group-data-[enter=run]/hero:motion-safe:animate-board-description md:mt-8 forced-colors:animate-none">
        {description}
      </p>
    </>
  );
}
