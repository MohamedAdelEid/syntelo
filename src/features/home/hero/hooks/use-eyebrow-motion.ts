import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

const hold = 3;
const duration = 0.52;

export function useEyebrowMotion(
  pillRef: RefObject<HTMLButtonElement | null>,
  messages: readonly string[],
  userPaused: RefObject<boolean>,
) {
  useGSAP(
    () => {
      const pill = pillRef.current;
      if (!pill || messages.length < 2) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const rows = gsap.utils.toArray<HTMLElement>(
          "[data-eyebrow-row]",
          pill,
        );
        const transition = { progress: 0 };
        let current = 0;
        let progress = 0;
        let widths: number[] = [];
        let height = 0;
        let inView = false;

        gsap.set(rows, { y: 0 });
        const moveRows = rows.map((row) => gsap.quickSetter(row, "y", "px"));

        const render = () => {
          const next = (current + 1) % rows.length;
          const travel = height * 0.75;
          const width = gsap.utils.interpolate(
            widths[current],
            widths[next],
            progress,
          );

          // Derive each row's complete visual state from the same playhead.
          rows.forEach((row, index) => {
            const visibility =
              (index === current && progress < 1) ||
              (index === next && progress > 0)
                ? "visible"
                : "hidden";
            if (row.style.visibility !== visibility)
              row.style.visibility = visibility;
          });
          moveRows[current](-travel * progress);
          moveRows[next](travel * (1 - progress));
          rows[current].style.opacity = String(Math.min(1, 2 * (1 - progress)));
          rows[next].style.opacity = String(Math.min(1, 2 * progress));
          pill.style.width = width + "px";
        };

        const measure = () => {
          // Read the independent rows together, then update the isolated mask.
          const sizes = rows.map((row) => row.getBoundingClientRect());
          widths = sizes.map(({ width }) => width);
          height = Math.max(...sizes.map((size) => size.height));
          pill.style.minHeight = height + "px";
          render();
        };

        measure();
        const resize = new ResizeObserver(measure);
        rows.forEach((row) => resize.observe(row));

        const tween = gsap.to(transition, {
          progress: 1,
          duration,
          delay: hold,
          repeatDelay: hold,
          paused: true,
          repeat: -1,
          ease: "sine.inOut",
          onUpdate() {
            const index = (this.iteration() - 1) % rows.length;
            if (index === current && transition.progress === progress) return;
            current = index;
            progress = transition.progress;
            render();
          },
        });

        function syncPlayback() {
          tween.paused(userPaused.current || !inView || document.hidden);
        }

        const togglePlayback = () => {
          userPaused.current = !userPaused.current;
          pill.setAttribute("aria-pressed", String(userPaused.current));
          if (userPaused.current && progress > 0 && progress < 1) {
            const end = (tween.iteration() - 1) * (duration + hold) + duration;
            tween.totalTime(end, false);
          }
          syncPlayback();
        };

        const intersection = new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          syncPlayback();
        });

        pill.disabled = false;
        pill.setAttribute("aria-pressed", String(userPaused.current));
        pill.addEventListener("click", togglePlayback);
        document.addEventListener("visibilitychange", syncPlayback);
        intersection.observe(pill);

        return () => {
          resize.disconnect();
          intersection.disconnect();
          document.removeEventListener("visibilitychange", syncPlayback);
          pill.removeEventListener("click", togglePlayback);
          pill.disabled = true;
          pill.style.removeProperty("width");
          pill.style.removeProperty("min-height");
          rows.forEach((row) => {
            row.style.removeProperty("visibility");
            row.style.removeProperty("opacity");
          });
        };
      });
      return () => media.revert();
    },
    { scope: pillRef, dependencies: [messages], revertOnUpdate: true },
  );
}
