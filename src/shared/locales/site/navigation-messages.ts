import type { Locale } from "@/shared/lib/locale";
import ar from "./ar.json";
import en from "./en.json";

export const siteNavigationMessages = {
  en: en.navigation,
  ar: ar.navigation,
} satisfies Record<Locale, typeof en.navigation>;
