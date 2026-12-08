"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { routes } from "@/shared/config/navigation";
import { useLocale } from "@/shared/lib/locale";
import { serviceMessages } from "@/shared/locales/services/messages";
import { headerMessages } from "../../locales/messages";
import { ContactLink } from "../../components/header-links";
import { LanguageSwitch, ThemeSwitch } from "../../components/header-switches";
import { DesktopNavigation } from "./desktop-navigation";
import { MobileNavigation } from "./mobile-navigation";
import { useDockMotion } from "./use-dock-motion";
import { useHeaderDisclosures } from "../../hooks/use-header-disclosures";

export function ExpandingDockClient({ logo }: { logo: ReactNode }) {
  const locale = useLocale();
  const messages = headerMessages[locale];
  const services = serviceMessages[locale];
  const homeLabel = messages.home;
  const disclosures = useHeaderDisclosures();
  const { header, open, setOpen, servicesButton, menuButton } = disclosures;
  useDockMotion(header);
  return (
    <header
      ref={header}
      className="container pointer-events-none sticky top-0 z-30 flex h-24 items-center justify-between"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          (open === "services" ? servicesButton : menuButton).current?.focus();
          setOpen(null);
        }
      }}
      onClick={(e) => {
        if (e.target instanceof Element && e.target.closest("a")) setOpen(null);
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-gutter top-1/2 mx-auto h-16 -translate-y-1/2 rounded-md border border-border bg-background lg:hidden"
      />
      <Link
        data-wing
        data-brand
        href={routes.home}
        aria-label={homeLabel}
        data-cursor-label={homeLabel}
        className="pointer-events-auto relative ms-5 flex min-h-11 items-center lg:ms-0"
      >
        {logo}
      </Link>
      <div
        data-shell
        className="pointer-events-none absolute inset-x-0 top-1/2 mx-auto hidden h-14 w-96 -translate-y-1/2 lg:block"
      >
        <div
          data-surface
          aria-hidden
          className="absolute inset-y-0 start-[calc(0px_-_var(--brand-wing,0rem))] end-[calc(0px_-_var(--control-wing,0rem))]"
        />
        <div
          data-integrated
          inert
          aria-hidden
          className="pointer-events-auto absolute inset-y-0 end-full flex w-[var(--brand-wing,0rem)] justify-end overflow-hidden"
        >
          <Link
            href={routes.home}
            aria-label={homeLabel}
            data-cursor-label={homeLabel}
            className="me-0.5 flex h-full w-[calc(9rem_-_2px)] shrink-0 items-center justify-center rounded-md border border-foreground/20 bg-background focus-visible:-outline-offset-4"
          >
            {logo}
          </Link>
        </div>
        <div
          data-integrated
          inert
          aria-hidden
          className="pointer-events-auto absolute inset-y-0 start-full flex w-[var(--control-wing,0rem)] overflow-hidden"
        >
          <div className="ms-0.5 flex h-full w-[calc(15rem_-_2px)] shrink-0 items-center justify-center rounded-md border border-foreground/20 bg-background">
            <LanguageSwitch locale={locale} label={messages.switchLanguage} />
            <ThemeSwitch label={messages.switchTheme} />
            <ContactLink label={messages.contact} />
          </div>
        </div>
        <DesktopNavigation
          disclosures={disclosures}
          messages={messages}
          services={services}
        />
      </div>
      <div
        data-wing
        data-contact
        className="pointer-events-auto relative hidden h-14 items-center gap-1 lg:flex"
      >
        <LanguageSwitch locale={locale} label={messages.switchLanguage} />
        <ThemeSwitch label={messages.switchTheme} />
        <ContactLink label={messages.contact} />
      </div>
      <MobileNavigation
        disclosures={disclosures}
        locale={locale}
        messages={messages}
        services={services}
      />
    </header>
  );
}
