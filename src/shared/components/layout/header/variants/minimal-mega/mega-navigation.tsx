"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { routes } from "@/shared/config/navigation";
import { useLocale } from "@/shared/lib/locale";
import { serviceMessages } from "@/shared/locales/services/messages";
import { headerPageIds } from "../../config/navigation";
import { headerMessages } from "../../locales/messages";
import { useHeaderDisclosures } from "../../hooks/use-header-disclosures";
import {
  ContactLink,
  ExploreServices,
  navItem,
} from "../../components/header-links";
import { LanguageSwitch, ThemeSwitch } from "../../components/header-switches";
import { RevealPanel } from "./reveal-panel";
import { ServiceIndex } from "./service-index";
import { MenuGlyph } from "./menu-glyph";
import { MobileMenu } from "./mobile-menu";

export function MegaNavigation({ logo }: { logo: ReactNode }) {
  const locale = useLocale(),
    m = headerMessages[locale],
    services = serviceMessages[locale];
  const { header, servicesButton, menuButton, open, setOpen } =
    useHeaderDisclosures();
  const expanded = open === "services",
    mobile = open === "mobile";
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const intro = document.querySelector("[data-wordmark-intro]");
        const departure = intro?.getAnimations()[0];
        const entrance = gsap.from("[data-arrive]", {
          paused: true,
          opacity: 0,
          y: 5,
          duration: 0.24,
          stagger: 0.034,
          ease: "power2.out",
        });
        let mounted = true;
        const play = () => {
          if (mounted) entrance.play();
        };
        if (departure) void departure.finished.then(play, play);
        else play();
        return () => {
          mounted = false;
        };
      });
      const root = header.current;
      const marker = root?.previousElementSibling;
      const observer = new IntersectionObserver(([entry]) => {
        root?.toggleAttribute("data-stuck", !entry.isIntersecting);
      });
      if (marker) observer.observe(marker);
      return () => {
        media.revert();
        observer.disconnect();
      };
    },
    { scope: header },
  );
  const closeDesktop = () => {
    if (expanded) setOpen(null);
  };
  const toggleLabel = mobile ? m.closeNavigation : m.openNavigation;
  return (
    <header
      ref={header}
      className="sticky top-0 z-30 h-[4.5rem] lg:h-[5.5rem] data-stuck:[&_[data-shell]]:ring-1 data-stuck:[&_[data-shell]]:ring-border/60"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          (mobile ? menuButton : servicesButton).current?.focus();
          setOpen(null);
        }
      }}
      onClick={(e) => {
        if (e.target instanceof Element && e.target.closest("a")) setOpen(null);
      }}
    >
      <div
        data-shell
        className="absolute inset-x-(--layout-header-inset) top-2 mx-auto max-w-header rounded-md bg-header-surface [--container-inset:var(--layout-header-inset)]"
        onPointerLeave={(e) => {
          if (
            e.pointerType === "mouse" &&
            !document.activeElement?.closest("#services-panel")
          )
            closeDesktop();
        }}
      >
        <div data-row className="rounded-md bg-header-surface">
          <div className="container flex h-16 items-center gap-1 lg:h-20 lg:gap-8">
            <Link
              href={routes.home}
              data-arrive
              aria-label={m.home}
              data-cursor-label={m.home}
              onPointerEnter={closeDesktop}
              className="flex min-h-11 items-center"
            >
              {logo}
            </Link>
            <nav
              aria-label={m.primaryNavigation}
              className="hidden items-center lg:flex"
            >
              <button
                ref={servicesButton}
                data-arrive
                aria-controls="services-panel"
                aria-expanded={expanded}
                data-cursor-label={services.label}
                className={navItem}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setOpen("services");
                }}
                onClick={(e) =>
                  setOpen(
                    e.detail &&
                      e.currentTarget.matches(":hover") &&
                      matchMedia("(hover: hover)").matches
                      ? "services"
                      : expanded
                        ? null
                        : "services",
                  )
                }
              >
                {services.label}
                <ChevronDown
                  aria-hidden
                  size={14}
                  className={`motion-safe:transition-transform ${expanded ? "rotate-180" : ""}`}
                />
              </button>
              <RevealPanel id="services-panel" open={expanded}>
                <div className="container pt-4 pb-8">
                  <div data-reveal className="mb-3 flex items-center gap-2">
                    <strong className="font-medium">{services.label}</strong>
                    <ExploreServices label={m.exploreServices} />
                  </div>
                  <ServiceIndex {...services} />
                </div>
              </RevealPanel>
              {headerPageIds.map((id) => (
                <Link
                  data-arrive
                  onFocus={closeDesktop}
                  onPointerEnter={closeDesktop}
                  key={id}
                  href={routes[id]}
                  data-cursor-label={m.links[id]}
                  className={navItem}
                >
                  {m.links[id]}
                </Link>
              ))}
            </nav>
            <div
              onPointerEnter={closeDesktop}
              onFocus={closeDesktop}
              className="ms-auto flex items-center"
            >
              <div
                data-arrive
                className="me-4 hidden border-e border-border pe-5 motion-safe:active:translate-y-px lg:block rtl:[&_svg]:-scale-x-100"
              >
                <ContactLink label={m.contact} />
              </div>
              <div data-arrive>
                <ThemeSwitch label={m.switchTheme} />
              </div>
              <div data-arrive>
                <LanguageSwitch locale={locale} label={m.switchLanguage} />
              </div>
              <button
                ref={menuButton}
                aria-label={toggleLabel}
                aria-controls="mobile-menu"
                aria-expanded={mobile}
                data-cursor-label={toggleLabel}
                onClick={() => setOpen(mobile ? null : "mobile")}
                className="relative grid size-11 place-items-center lg:hidden"
              >
                <MenuGlyph open={mobile} />
              </button>
            </div>
          </div>
        </div>
        <MobileMenu open={mobile} />
      </div>
    </header>
  );
}
