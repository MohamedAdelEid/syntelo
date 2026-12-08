import {
  AppWindow,
  Cloud,
  CodeXml,
  DraftingCompass,
  Smartphone,
  Workflow,
} from "lucide-react";
import { serviceIds } from "@/shared/config/navigation";
import type { ServiceMessages } from "@/shared/locales/services/messages";

const icons = {
  "software-engineering": CodeXml,
  "web-development": AppWindow,
  "mobile-development": Smartphone,
  "ui-ux-design": DraftingCompass,
  "ai-automation": Workflow,
  "cloud-devops": Cloud,
};

export function ServiceIndex({ label, names }: ServiceMessages) {
  return (
    <ul
      aria-label={label}
      className="grid lg:grid-flow-col lg:grid-cols-3 lg:grid-rows-2"
    >
      {serviceIds.map((id, index) => {
        const Icon = icons[id];
        return (
          <li
            key={id}
            className={
              index >= 2 ? "lg:border-s lg:border-border lg:ps-8" : undefined
            }
          >
            <span
              data-reveal
              data-cursor-label={names[id]}
              className="flex items-center gap-3 py-2 text-sm text-foreground lg:py-3"
            >
              <Icon aria-hidden size={18} strokeWidth={1.5} />
              {names[id]}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
