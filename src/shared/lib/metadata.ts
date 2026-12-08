import type { Metadata } from "next";

import { siteConfig } from "@/shared/config/site";
import en from "@/shared/locales/site/en.json";

type PageMetadataInput = {
  title?: string;
  description?: string;
  path: string;
};

export function createPageMetadata({
  title,
  description = en.description,
  path,
}: PageMetadataInput): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    ...(siteConfig.url ? { alternates: { canonical: path } } : {}),
    openGraph: {
      title: title ?? siteConfig.name,
      description,
      siteName: siteConfig.name,
      type: "website",
      ...(siteConfig.url ? { url: path } : {}),
    },
  };
}
