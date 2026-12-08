import type { RefObject } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const headerScrollThreshold = 48;

export function useDockMotion(header: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add(
        {
          desktop: "(min-width: 64rem)",
          reduced: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          if (!context.conditions?.desktop) return;
          const reduced = context.conditions.reduced;
          const root = header.current;
          if (!root) return;
          const outside = root.querySelectorAll<HTMLElement>("[data-wing]");
          const inside =
            root.querySelectorAll<HTMLElement>("[data-integrated]");
          function activateIntegrated(active: boolean) {
            for (const [elements, hidden] of [
              [outside, active],
              [inside, !active],
            ] as const) {
              elements.forEach((el) => {
                if (el.inert === hidden && el.ariaHidden === String(hidden))
                  return;
                el.inert = hidden;
                el.ariaHidden = String(hidden);
              });
            }
          }
          const timeline = gsap.timeline({
            defaults: { ease: "sine.inOut" },
            onUpdate() {
              activateIntegrated(this.progress() > 0.52);
            },
            scrollTrigger: {
              start: headerScrollThreshold,
              end: "max",
              toggleActions: "play none none reverse",
              invalidateOnRefresh: true,
            },
          });
          timeline
            .to(
              "[data-wing]",
              { y: -88, duration: reduced ? 0.001 : 0.25, ease: "power2.in" },
              0,
            )
            .fromTo(
              "[data-shell]",
              { "--brand-wing": "0rem", "--control-wing": "0rem" },
              {
                "--brand-wing": "9rem",
                "--control-wing": "15rem",
                duration: reduced ? 0.001 : 0.42,
                ease: "power2.out",
              },
              ">",
            );
          return () => activateIntegrated(false);
        },
      );
      return () => media.revert();
    },
    { scope: header },
  );
}
