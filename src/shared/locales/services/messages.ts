import type { ServiceId } from "@/shared/config/navigation";
import type { Locale } from "@/shared/lib/locale";
import ar from "./ar.json";
import en from "./en.json";

export type ServiceMessages = {
  label: string;
  names: Record<ServiceId, string>;
};

export const serviceMessages = { en, ar } satisfies Record<
  Locale,
  ServiceMessages
>;
