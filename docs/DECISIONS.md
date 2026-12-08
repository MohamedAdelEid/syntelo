# Decisions

## Accepted

1. **Next.js 16.5 App Router, `src/`, `@/*` alias** via `create-next-app@16.5.0`; scaffold defaults (`cacheComponents`, `partialPrefetching`, `@tailwindcss/turbopack` loader) kept.
2. **pnpm 11** as the only package manager (`packageManager` pinned, `pnpm-lock.yaml`).
3. **TypeScript 6.0.3, not 7.x.** `eslint-config-next@16.5.0` supports `typescript <6.1.0`.
4. **Feature-based architecture** with ESLint `no-restricted-imports` boundaries (no extra plugin).
5. **Theme:** next-themes, class strategy, system default.
6. **Pre-launch SEO:** `robots` disallows all, sitemap is empty, canonical/OG URLs need `NEXT_PUBLIC_SITE_URL`.
7. **Playwright runs against `next dev`** on port 3100, Chromium only.
8. **Default favicon and starter assets removed;** no brand assets exist yet, so the site has no favicon.
9. **Local fonts:** Geist (English) and Thmanyah Sans (Arabic), registered with `@font-face` instead of `next/font`. Google-hosted Geist, Geist Mono and the cursor's Outfit were removed; monospace uses the system stack. The two Thmanyah serif families are supplied but not registered. No dependency was added.

10. **Animation stack:** GSAP 3.15.1, `@gsap/react`, Lenis and Hairline installed alongside the existing Motion 14.14.0 (not upgraded). No `gsap.ts`, variants, providers or wrappers until real code needs them.
11. **Skills at project scope**, copied (no symlinks) into `.claude/skills` and pinned by commit in `skills-lock.json`.
12. **`frontend-design` and Hairline skills reused** from the user's Claude plugins instead of duplicated.
13. **`baseline-ui` and `fixing-motion-performance` come from `ibelick/skills`;** `ibelick/ui-skills` no longer contains them and links there.
14. **`impeccable` not enabled.** The skills CLI audit rated it Snyk FAIL/CRITICAL and Socket WARN. It downloads a native binary on first use, its audit/critique reports are saved to a hosted Impeccable store unless opted out, one build flow sends telemetry, and it can add agent hooks. It was installed, then removed. To enable after approval: `pnpm dlx skills@1.10.1 add pbakaus/impeccable --skill impeccable -a claude-code --copy`.

## Unresolved

- Whether to enable `impeccable` (decision 14).
- ESLint 10 is outside the peer range of `eslint-plugin-import`, `-jsx-a11y` and `-react` (pulled in by `eslint-config-next`). Lint passes today; moving to ESLint 9 would clear the warnings.

- **Node version:** Node 26 is the current LTS line, but the development machine runs 24.18. `engines` is `>=24` and `.nvmrc` is `24`; revisit after confirming Next 16.5 on Node 26.
- **Dependency freshness:** pnpm's release-age cooldown installed `motion@14.14.0` and `lucide-react@1.87.x` although slightly newer versions exist.
- Production domain, brand identity, favicon, content, and the launch-time robots/sitemap policy.
- Circular-dependency checking is not automated.

### English and Arabic interface

The language control updates the document language and direction and stores the visitor's choice locally. Both languages use the existing route paths, and the locale store uses React's external-store subscription. Paired English and Arabic JSON resources live with their feature, slice, shared component, or design variant. Service names have one shared source and navigation destinations are stored separately.
