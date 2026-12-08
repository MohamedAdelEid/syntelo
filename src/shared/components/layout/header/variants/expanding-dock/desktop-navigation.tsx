import Link from "next/link";
import { useRef } from "react";
import { routes } from "@/shared/config/navigation";
import { headerPageIds } from "../../config/navigation";
import type { ServiceMessages } from "@/shared/locales/services/messages";
import {
  Categories,
  ExploreServices,
  navItem,
} from "../../components/header-links";
import type { HeaderMessages } from "../../locales/messages";
import type { HeaderDisclosures } from "../../hooks/use-header-disclosures";
import { ChevronDown } from "lucide-react";
export function DesktopNavigation({
  disclosures,
  messages,
  services,
}: {
  disclosures: HeaderDisclosures;
  messages: HeaderMessages;
  services: ServiceMessages;
}) {
  const { open, setOpen, servicesButton } = disclosures;
  const hoverOpened = useRef(false);
  return (
    <nav
      aria-label={messages.primaryNavigation}
      className="pointer-events-auto absolute left-1/2 flex h-full w-96 -translate-x-1/2 items-center justify-center rounded-md bg-background ring-1 ring-foreground/20 ring-inset"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-[13px] end-[calc(100%_-_1px)] w-[clamp(0px,var(--brand-wing,0px),4px)] border-y border-foreground/20 bg-background"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-[13px] start-[calc(100%_-_1px)] w-[clamp(0px,var(--control-wing,0px),4px)] border-y border-foreground/20 bg-background"
      />
      <div
        className="flex h-full items-center"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse" && !open) {
            hoverOpened.current = true;
            setOpen("services");
          }
        }}
        onPointerLeave={(e) => {
          if (
            e.pointerType === "mouse" &&
            hoverOpened.current &&
            !e.currentTarget.contains(document.activeElement)
          )
            setOpen(null);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null);
        }}
      >
        <button
          ref={servicesButton}
          data-cursor-label={services.label}
          aria-expanded={open === "services"}
          aria-controls="services-panel"
          className={navItem}
          onClick={() => {
            setOpen(
              open === "services" && !hoverOpened.current ? null : "services",
            );
            hoverOpened.current = false;
          }}
        >
          {services.label}
          <ChevronDown
            aria-hidden
            size={14}
            className={`transition-transform motion-reduce:transition-none ${open === "services" ? "rotate-180" : ""}`}
          />
        </button>
        <div
          id="services-panel"
          inert={open !== "services"}
          className={`absolute start-[calc(0px_-_var(--brand-wing,0rem))] end-[calc(0px_-_var(--control-wing,0rem))] top-full pt-0.5 transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none ${open === "services" ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"}`}
        >
          <div className="rounded-md border border-border bg-background p-2">
            <Categories {...services} />
            <ExploreServices label={messages.exploreServices} />
          </div>
        </div>
      </div>
      {headerPageIds.map((id) => (
        <Link
          key={id}
          data-cursor-label={messages.links[id]}
          className={navItem}
          href={routes[id]}
        >
          {messages.links[id]}
        </Link>
      ))}
    </nav>
  );
}
