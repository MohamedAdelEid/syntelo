# Architecture

The Next.js App Router composes server-first features. Each substantial page section or capability is a vertical slice.

## Layers

```text
src/
├── app/        routing, layouts, metadata, sitemap/robots (thin)
├── features/   page composition and independently owned section slices
├── shared/     site-wide UI, configuration, locale resources, utilities and providers
├── assets/     compiled local assets: fonts/<language>/<family>/
└── styles/     globals.css, fonts.css, tokens.css, animations.css
tests/e2e/      Playwright tests
docs/           project documentation
```

Shared motion and brand components live in `src/shared/components`. Website artwork lives in `public/brand`.

## Feature and slice ownership

| Location                                 | Responsibility                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `features/home/components/home-page.tsx` | Home page layout and section composition                                                                     |
| `features/home/hero/`                    | Hero slice with a public entry, reusable components, hooks, configuration, locales, and named designs        |
| `features/work/`                         | Work gallery and its localized heading. The gallery shares its media catalog with Home                       |
| `shared/components/layout/header/`       | Site-wide header with reusable announcement, navigation links, switches, disclosure state, and named designs |
| `shared/components/motion/cursor/`       | Custom cursor, pointer tracking, and cursor translations                                                     |
| `app/_components/` and `app/_locales/`   | Route-owned UI and messages for the not-found page                                                           |

Use `components/` for presentation and composition, `hooks/` for interactive state and effects, `locales/` for translation resources, `config/` for structural data, `lib/` for pure helpers, and `types/` for shared contracts that need their own home. Keep a helper or type next to its sole consumer. Add directories only when the owning slice needs them. A small feature such as Work can keep its single section together without an extra slice folder.

## Design variants

Home selects **System Board** through `features/home/hero/index.ts`. The variant places the eyebrow, headline and description at the inline start and the supplied interactive SVG at the inline end on desktop. Narrow layouts put the copy first and the board underneath. It owns its headline and description in `variants/system-board/locales/` and shares the eyebrow with the slice and owns its two actions in `variants/system-board/actions/`. The headline uses one color; its locale entry splits it into `before` and `accent`, and `headline-underline.tsx` draws the strokes under the accent. **Inline Showcase** remains available as a separate design and keeps the slice headline, service-link description and actions.

The marketing layout selects **Minimal Mega** through `shared/components/layout/header/site-header.tsx`. Its sticky row reveals a clipped Services index on desktop and a compact disclosure on mobile. Both designs share the announcement, controls, locale resources, and link configuration.

Each active entry has one static, server-only variant import. Add a new named composition under `variants/` and switch that import to activate it. Keep variants independent and compose their common pieces from the owning slice. Inactive variants stay outside the entry's client dependency graph.

## Localization

The existing locale store uses the visitor's saved selection and updates the document's `lang` and `dir`. Both languages share the current URLs. Static HTML and crawler metadata use English. A saved Arabic selection sets `lang` and `dir` before first paint (`shared/lib/locale-entry.ts`), so the layout does not mirror at hydration; the text itself switches when React hydrates. Locale-aware client leaves select the appropriate JSON messages and update on a language switch.

Keep matching `en.json` and `ar.json` resources at the owner. Hero has shared messages and a pair for each design that needs dedicated copy. Header labels belong to Header. The header and Home resolve service labels from `shared/locales/services/` by stable IDs. Header order and route destinations live in configuration. Brand and project names retain their original spelling.

The System Board variant owns the production adaptation of the SVG and its interaction engine. Inside `illustration/`, the scene and geometry are pure data, `ambient.ts` holds the idle choreography, and the engine composes `spring.ts`, `signals.ts` and `idle-details.ts`. The `syntelo-hero-illustration*/` deliveries and preview projects sit outside the marketing application's TypeScript, lint, and formatting checks. The board and header share route names from the site locale resources and the Services name from the services locale resources.

## Animation

Ownership and rules live in [ANIMATION_GUIDELINES.md](ANIMATION_GUIDELINES.md). Shared motion configuration goes in `shared/lib/motion`; feature animation stays in its feature; GSAP, Lenis and browser-only code run only in small Client Components.

AI agent skills are tooling in `.claude/skills`, outside the application and excluded from lint and format.

## Dependency direction

```text
app ──► features ──► shared
 └──────────────────►
```

- Allowed: `app → features`, `app → shared`, `features → shared`.
- Forbidden: `shared → features|app`, `features → app`, deep imports into another feature, circular dependencies.
- Layer and feature import rules are enforced by `no-restricted-imports` in [eslint.config.mjs](../eslint.config.mjs). Features expose a small public API through `index.ts`. Use relative imports within a feature. Page composition uses slice entries, and variants import shared slice pieces directly. Review slice boundaries and circular dependencies in code review.

## Rendering

Server Components by default. Add `"use client"` only for hooks, browser APIs, events, animation and theme switching, on the smallest component possible. Marketing pages are static. The project runs with Next's `cacheComponents` and `partialPrefetching` (scaffold defaults for Next 16.5). Only `NEXT_PUBLIC_*` variables reach the browser.

## SEO

`createPageMetadata` (`shared/lib/metadata.ts`) builds per-page metadata. Canonical and Open Graph URLs, `metadataBase` and the robots sitemap link are emitted only when `NEXT_PUBLIC_SITE_URL` is set. `robots.ts` disallows all crawling and `sitemap.ts` is empty until launch.
