import { routes } from "@/shared/config/navigation";
import type { ServiceId } from "@/shared/config/navigation";

export const heroDestinations = {
  project: routes.contact,
  work: routes.work,
  showcase: routes.work,
} as const;

export const heroServiceGroups = [
  { id: "custom-software", categories: ["software-engineering"] },
  {
    id: "web-mobile-apps",
    categories: ["web-development", "mobile-development"],
  },
  { id: "ai-automation", categories: ["ai-automation"] },
] as const satisfies readonly {
  id: string;
  categories: readonly ServiceId[];
}[];
