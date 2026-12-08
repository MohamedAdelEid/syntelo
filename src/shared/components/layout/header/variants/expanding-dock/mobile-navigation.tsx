import Link from "next/link";
import { routes } from "@/shared/config/navigation";
import { headerPageIds } from "../../config/navigation";
import type { Locale } from "@/shared/lib/locale";
import type { ServiceMessages } from "@/shared/locales/services/messages";
import {
  Categories,
  ContactLink,
  ExploreServices,
  navItem,
} from "../../components/header-links";
import type { HeaderMessages } from "../../locales/messages";
import type { HeaderDisclosures } from "../../hooks/use-header-disclosures";
import { Menu, X } from "lucide-react";
import { LanguageSwitch, ThemeSwitch } from "../../components/header-switches";
const panel =
  "absolute rounded-md border border-border bg-background p-2 transition-[opacity,translate] duration-200 ease-out starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none";

export function MobileNavigation({
  disclosures,
  locale,
  messages,
  services,
}: {
  disclosures: HeaderDisclosures;
  locale: Locale;
  messages: HeaderMessages;
  services: ServiceMessages;
}) {
  const { open, setOpen, menuButton } = disclosures;
  return (
    <>
      {" "}
      <div className="pointer-events-auto relative flex items-center lg:hidden">
        <LanguageSwitch locale={locale} label={messages.switchLanguage} />
        <ThemeSwitch label={messages.switchTheme} />
        <button
          ref={menuButton}
          aria-controls="mobile-navigation"
          aria-expanded={open === "mobile"}
          aria-label={
            open === "mobile"
              ? messages.closeNavigation
              : messages.openNavigation
          }
          className="pointer-events-auto relative me-2 grid size-12 place-items-center rounded-sm bg-secondary lg:hidden"
          onClick={() => setOpen(open === "mobile" ? null : "mobile")}
        >
          {open === "mobile" ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <nav
        id="mobile-navigation"
        aria-label={messages.mobileNavigation}
        inert={open !== "mobile"}
        className={`${panel} inset-x-gutter top-20 grid gap-1 lg:hidden ${open === "mobile" ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}
      >
        <details>
          <summary
            data-cursor-label={services.label}
            className="min-h-11 cursor-pointer rounded-xl px-4 py-3 text-sm font-medium"
          >
            {services.label}
          </summary>
          <Categories {...services} />
          <ExploreServices label={messages.exploreServices} />
        </details>
        {headerPageIds.map((id) => (
          <Link key={id} className={navItem} href={routes[id]}>
            {messages.links[id]}
          </Link>
        ))}
        <ContactLink label={messages.contact} />
      </nav>
    </>
  );
}
