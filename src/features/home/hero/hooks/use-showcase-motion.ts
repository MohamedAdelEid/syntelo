import { useEffect } from "react";
import type { RefObject } from "react";

const hold = 4400;

export function useShowcaseMotion(
  linkRef: RefObject<HTMLAnchorElement | null>,
) {
  useEffect(() => {
    const link = linkRef.current;
    if (!link) return;

    const [first, second, third] = link.querySelectorAll<HTMLElement>(
      "[data-showcase-slide]",
    );
    if (!first || !second || !third) return;

    const video = link.querySelector("video");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const hover = matchMedia("(hover: hover) and (pointer: fine)");
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let cards = [first, second, third] as const;
    let inView = false;
    let timer: number | undefined;
    let moving = false;

    const positionCards = () => {
      cards.forEach((card, index) => {
        card.dataset.position = String(index);
        delete card.dataset.motion;
      });
    };

    const settle = () => {
      const [front, next, rear] = cards;
      cards = [next, rear, front];
      positionCards();
      moving = false;
    };

    const sync = () => {
      window.clearTimeout(timer);
      const visible = inView && !document.hidden;

      if (!motion.matches) {
        cards = [first, second, third];
        moving = false;
        positionCards();
      } else if (!visible && moving) {
        settle();
      }

      const active =
        motion.matches &&
        visible &&
        !(hover.matches && link.matches(":hover")) &&
        !link.matches(":focus-visible");

      if (!active || moving) {
        video?.pause();
        return;
      }

      if (video?.paused && cards[0].contains(video))
        void video.play().catch(() => {});
      timer = window.setTimeout(advance, hold);
    };

    const advance = () => {
      moving = true;
      cards[0].dataset.motion = "cycle";
      cards[1].dataset.motion = "promote";
      cards[2].dataset.motion = "lift";
      sync();
    };

    const onAnimationEnd = (event: AnimationEvent) => {
      if (
        moving &&
        event.target === cards[0] &&
        event.animationName === "showcase-cycle"
      ) {
        settle();
        sync();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });

    observer.observe(link);
    link.addEventListener("animationend", onAnimationEnd, options);
    motion.addEventListener("change", sync, options);
    hover.addEventListener("change", sync, options);
    document.addEventListener("visibilitychange", sync, options);
    link.addEventListener("pointerenter", sync, options);
    link.addEventListener("pointerleave", sync, options);
    link.addEventListener("focus", sync, options);
    link.addEventListener("blur", sync, options);

    return () => {
      listeners.abort();
      observer.disconnect();
      window.clearTimeout(timer);
      video?.pause();
      cards = [first, second, third];
      positionCards();
    };
  }, [linkRef]);
}
