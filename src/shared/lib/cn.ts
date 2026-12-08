import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Registers the type roles from tokens.css as font sizes, so that merging
// "text-lead text-muted-foreground" does not treat them as competing colors.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display",
        "heading",
        "title",
        "lead",
        "body",
        "nav",
        "button",
        "label",
        "caption",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
