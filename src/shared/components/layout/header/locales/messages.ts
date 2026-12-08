import type { Locale } from "@/shared/lib/locale";
import { siteNavigationMessages } from "@/shared/locales/site/navigation-messages";
import type { headerPageIds } from "../config/navigation";
import ar from "./ar.json";
import en from "./en.json";

export type HeaderMessages = typeof en & {
  links: Record<(typeof headerPageIds)[number], string>;
};

export const headerMessages = {
  en: { ...en, links: siteNavigationMessages.en },
  ar: { ...ar, links: siteNavigationMessages.ar },
} satisfies Record<Locale, HeaderMessages>;
