const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");

export const siteConfig = {
  name: "Syntelo",
  url: rawUrl ? rawUrl : undefined,
} as const;
