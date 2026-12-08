import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

// The panel keeps its intrinsic dimensions. Clipping it reveals the surface
// without measuring its children or changing the sticky row's geometry.
export function RevealPanel({
  open,
  id,
  children,
}: {
  open: boolean;
  id: string;
  children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  useGSAP(
    () => {
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: "power2.out" },
      });
      tl.fromTo(
        panel.current,
        {
          clipPath:
            "inset(0 0 100% 0 round 0 0 var(--radius-md) var(--radius-md))",
        },
        {
          clipPath:
            "inset(0 0 0% 0 round 0 0 var(--radius-md) var(--radius-md))",
          duration: 0.32,
        },
      ).fromTo(
        "[data-reveal]",
        { y: -5, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.16, stagger: 0.016 },
        0.055,
      );
      timeline.current = tl;
      return () => {
        timeline.current = null;
      };
    },
    { scope: panel },
  );
  useGSAP(
    () => {
      const media = matchMedia("(prefers-reduced-motion: reduce)");
      function sync() {
        const tl = timeline.current;
        if (!tl) return;
        if (media.matches) tl.progress(open ? 1 : 0).pause();
        else if (open) tl.timeScale(1).play();
        else tl.timeScale(1.5).reverse();
      }
      sync();
      media.addEventListener("change", sync);
      return () => media.removeEventListener("change", sync);
    },
    { scope: panel, dependencies: [open], revertOnUpdate: true },
  );
  return (
    <div
      ref={panel}
      id={id}
      inert={!open}
      aria-hidden={!open}
      className="absolute inset-x-0 top-[calc(100%-var(--radius-md))] hidden max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-b-md border-b border-border bg-header-surface pt-[var(--radius-md)] [clip-path:inset(0_0_100%_0)] lg:block"
    >
      {children}
    </div>
  );
}
