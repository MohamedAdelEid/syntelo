import type { Metadata } from "next";

import geistUrl from "@/assets/fonts/en/geist/Geist-Variable.woff2" with {
  turbopackModuleType: "asset",
};
import { WordmarkIntro } from "@/shared/components/brand/wordmark-intro";
import {
  CustomCursor,
  captureEntryPointer,
} from "@/shared/components/motion/cursor";
import { siteConfig } from "@/shared/config/site";
import { applyEntryLocale } from "@/shared/lib/locale-entry";
import en from "@/shared/locales/site/en.json";
import { ThemeProvider } from "@/shared/providers/theme-provider";
import "@/styles/globals.css";

export const metadata: Metadata = {
  ...(siteConfig.url ? { metadataBase: new URL(siteConfig.url) } : {}),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  icons: {
    icon: "/brand/icons/favicon.svg",
    apple: "/brand/icons/apple-touch-icon.png",
  },
  description: en.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        {/* Only the default language's upright face is needed at first paint. */}
        <link
          rel="preload"
          href={geistUrl}
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script dangerouslySetInnerHTML={{ __html: applyEntryLocale }} />
        <script dangerouslySetInnerHTML={{ __html: captureEntryPointer }} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <CustomCursor />
          <WordmarkIntro />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
