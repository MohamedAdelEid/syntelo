import type { MetadataRoute } from "next";

import { siteConfig } from "@/shared/config/site";

// Pre-launch: block all crawlers until the site is ready for indexing.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/" },
    ...(siteConfig.url ? { sitemap: `${siteConfig.url}/sitemap.xml` } : {}),
  };
}
