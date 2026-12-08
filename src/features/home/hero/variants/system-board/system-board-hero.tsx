import { HeroEyebrow } from "../../components/hero-eyebrow";
import { SystemBoardActions } from "./actions/system-board-actions";
import { HeroIllustration } from "./illustration/hero-illustration";
import { SystemBoardCopy } from "./system-board-copy";
import { SystemBoardEntrance } from "./system-board-entrance";

export function SystemBoardHero() {
  return (
    <SystemBoardEntrance>
      <div className="min-w-0">
        <HeroEyebrow
          className="justify-items-start group-data-[enter=run]/hero:motion-safe:animate-board-eyebrow forced-colors:animate-none"
          pillClassName="rounded-md bg-(--board-eyebrow-surface) text-muted-foreground forced-colors:border"
          rowClassName="gap-2.5 py-1.5 ps-3 pe-3.5 [&>span:first-child]:ring-3 [&>span:first-child]:ring-brand-teal/20"
        />
        <SystemBoardCopy />
        <SystemBoardActions />
      </div>
      <HeroIllustration />
    </SystemBoardEntrance>
  );
}
