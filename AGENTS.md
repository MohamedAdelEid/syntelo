<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Syntelo — Agent Instructions

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/CODING_STANDARDS.md](docs/CODING_STANDARDS.md) before changing code.

- **Boundaries:** `app → features → shared`; never the reverse; no deep imports into another feature (use its `index.ts`). ESLint enforces this.
- **Rendering:** Server Components by default; `"use client"` only on the smallest leaf that needs it. Never expose secrets; only `NEXT_PUBLIC_*` reaches the browser.
- **Conventions:** kebab-case files, named exports, `@/` aliases, strict TS, no `any`, no lint/TS suppressions, no placeholder modules or speculative abstractions.
- **Dependencies:** pnpm only. Do not install deferred technologies (GSAP, Three.js, next-intl, Zod, React Hook Form, UI primitives…) until a feature requires them; log it in [docs/DECISIONS.md](docs/DECISIONS.md).
- **Design system:** use semantic tokens from `src/styles/tokens.css` (single source of truth); no hard-coded colors. See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).
- **Fonts:** assets live in `src/assets/fonts/<language>/<family>/` with their license; `src/styles/fonts.css` is the only place that registers them; `src/styles/tokens.css` selects them. Components use `font-sans` / `font-display` and the `text-<role>` utilities, never a family name, `next/font` or their own `@font-face`. Never put font files in `public/`, request external font services, duplicate formats, or synthesize weights or styles. See [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).
- **Styling:** use Tailwind utilities and variants wherever they express a style cleanly. Keep `globals.css` for stylesheet imports, framework configuration, and browser-wide rules. Put all design tokens in `src/styles/tokens.css`. Avoid CSS modules, custom classes, and static inline styles when utilities suffice. Preserve dynamic values required for motion or runtime sizing. Delete the superseded rules after migrating a style.
- **Vertical slices:** organize features by page section or capability. Compose slices through their small public entry points. Within a slice, group components, hooks, locales, config, pure helpers, types, and motion by actual ownership. Create a directory when it has a real responsibility. Keep reusable code at the lowest common owner.
- **Design variants:** give each design a descriptive name and a self-contained composition. Keep its specialized components, interactions, motion, and copy beside it. Compose reusable pieces from the owning slice. Select one active design through a server-only entry so inactive designs stay out of the client import graph.
- **Localization:** use the existing locale store and paired English and Arabic JSON resources at the feature, slice, shared-component, or variant that owns the text. Localize all translatable copy, including accessibility and cursor labels. Keep URLs, assets, IDs, and animation settings in code. Reuse canonical translations through stable keys and preserve document direction and keyboard behavior.
- **Motion:** CSS for simple states, Motion (`motion/react`) for components, GSAP + `useGSAP` for timelines and scroll, Hairline for SVG figures; Lenis stays inactive until designed. One engine per element property; register only the GSAP plugins used; honor reduced motion in CSS **and** JS; content must work without animation. See [docs/ANIMATION_GUIDELINES.md](docs/ANIMATION_GUIDELINES.md).
- **Skills:** project skills live in `.claude/skills` (restore: `pnpm dlx skills@1.10.1 install`); routing is in [CLAUDE.md](CLAUDE.md).
- **Validate before finishing:** `pnpm check`, `pnpm build`, and `pnpm test:e2e` for behavior changes. Keep docs in sync with the code.
