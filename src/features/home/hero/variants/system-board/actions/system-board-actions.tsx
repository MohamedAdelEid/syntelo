"use client";

import { domAnimation, LazyMotion, MotionConfig } from "motion/react";
import { cn } from "@/shared/lib/cn";
import { useLocale } from "@/shared/lib/locale";
import { heroDestinations } from "../../../config/hero";
import { heroMessages } from "../../../locales/messages";
import { PrimaryAction } from "./primary-action";
import { SecondaryAction } from "./secondary-action";

// CSS owns each wrapper's entrance; Motion owns the link inside it.
const arrive =
  "group-data-[enter=run]/hero:motion-safe:animate-board-action focus-within:animate-none! forced-colors:animate-none";

export function SystemBoardActions() {
  const { actions } = heroMessages[useLocale()];

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 md:mt-9">
          <div
            className={cn("w-full [--action-delay:1160ms] sm:w-auto", arrive)}
          >
            <PrimaryAction
              href={heroDestinations.project}
              label={actions.project.label}
            />
          </div>
          <div className={cn("[--action-delay:1240ms]", arrive)}>
            <SecondaryAction
              href={heroDestinations.work}
              label={actions.work.label}
              cursorLabel={actions.work.cursorLabel}
            />
          </div>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
