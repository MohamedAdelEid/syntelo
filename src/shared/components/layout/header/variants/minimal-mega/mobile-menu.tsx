import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { motion, stagger, useReducedMotion, type Variants } from "motion/react";
import { useRef } from "react";
import { routes } from "@/shared/config/navigation";
import { useLocale } from "@/shared/lib/locale";
import { serviceMessages } from "@/shared/locales/services/messages";
import { headerPageIds } from "../../config/navigation";
import { headerMessages } from "../../locales/messages";
import { ContactLink, ExploreServices } from "../../components/header-links";
import { ServiceIndex } from "./service-index";

const panel: Variants = {
  open: {
    height: "auto",
    transition: {
      type: "spring",
      visualDuration: 0.42,
      bounce: 0.06,
      delayChildren: stagger(0.034, { startDelay: 0.055 }),
    },
  },
  closed: {
    height: 0,
    transition: {
      duration: 0.34,
      ease: [0.4, 0, 0.2, 1],
      delayChildren: stagger(0.015, { from: "last" }),
    },
  },
};
const item: Variants = {
  open: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", visualDuration: 0.28, bounce: 0.05 },
  },
  closed: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.16, ease: "easeOut" },
  },
};
const instant: Variants = {
  open: { height: "auto", transition: { duration: 0 } },
  closed: { height: 0, transition: { duration: 0 } },
};

export function MobileMenu({ open }: { open: boolean }) {
  const locale = useLocale();
  const m = headerMessages[locale];
  const services = serviceMessages[locale];
  const details = useRef<HTMLDetailsElement>(null);
  const reduce = useReducedMotion();
  const rowMotion = reduce ? undefined : item;
  return (
    <motion.div
      id="mobile-menu"
      inert={!open}
      aria-hidden={!open}
      initial={false}
      animate={open ? "open" : "closed"}
      variants={reduce ? instant : panel}
      onAnimationComplete={(state) => {
        if (state === "closed" && details.current) details.current.open = false;
      }}
      className="overflow-clip rounded-b-md lg:hidden"
    >
      <nav
        aria-label={m.mobileNavigation}
        className="container max-h-[calc(100dvh-8rem)] overflow-y-auto pt-2 pb-6"
      >
        <motion.details
          variants={rowMotion}
          ref={details}
          className="group border-b border-border"
        >
          <summary
            data-cursor-label={services.label}
            className="flex min-h-12 items-center justify-between text-lg"
          >
            {services.label}
            <ChevronDown
              aria-hidden
              size={16}
              className="group-open:rotate-180 motion-safe:transition-transform"
            />
          </summary>
          <ExploreServices label={m.exploreServices} />
          <ServiceIndex {...services} />
        </motion.details>
        {headerPageIds.map((id) => (
          <motion.div variants={rowMotion} key={id}>
            <Link
              href={routes[id]}
              data-cursor-label={m.links[id]}
              className="flex min-h-12 items-center border-b border-border text-lg"
            >
              {m.links[id]}
            </Link>
          </motion.div>
        ))}
        <motion.div variants={rowMotion} className="mt-5">
          <ContactLink label={m.contact} />
        </motion.div>
      </nav>
    </motion.div>
  );
}
