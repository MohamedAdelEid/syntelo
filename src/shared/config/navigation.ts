export const routes = {
  home: "/",
  services: "/services",
  work: "/work",
  about: "/about",
  insights: "/insights",
  contact: "/contact",
} as const;

export const serviceIds = [
  "software-engineering",
  "web-development",
  "mobile-development",
  "ui-ux-design",
  "ai-automation",
  "cloud-devops",
] as const;

export type ServiceId = (typeof serviceIds)[number];
