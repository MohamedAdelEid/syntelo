import type { Locale } from "@/shared/lib/locale";
import ar from "./ar.json";
import en from "./en.json";

export const systemBoardMessages = { en, ar } satisfies Record<
  Locale,
  typeof en
>;
