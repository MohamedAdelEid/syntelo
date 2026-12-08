import type { Locale } from "@/shared/lib/locale";
import ar from "./ar.json";
import en from "./en.json";

export const workMessages = { en, ar } satisfies Record<Locale, typeof en>;
