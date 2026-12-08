# Syntelo

Website for Syntelo, a technology company and software engineering studio. Currently at **Phase 01**: engineering foundation only (no site design yet).

## Requirements

- Node.js >= 24 (see `.nvmrc`)
- pnpm >= 11 (`corepack enable`)

## Getting started

```bash
pnpm install
cp .env.example .env.local   # optional
pnpm exec playwright install chromium   # first time, for e2e tests
pnpm dev
```

## Scripts

| Command             | Purpose                                   |
| ------------------- | ----------------------------------------- |
| `pnpm dev`          | Development server                        |
| `pnpm build`        | Production build                          |
| `pnpm start`        | Serve the production build                |
| `pnpm lint`         | ESLint (includes architecture boundaries) |
| `pnpm lint:fix`     | ESLint with autofix                       |
| `pnpm format`       | Prettier write                            |
| `pnpm format:check` | Prettier check                            |
| `pnpm typecheck`    | Route types + `tsc --noEmit`              |
| `pnpm test:e2e`     | Playwright smoke tests                    |
| `pnpm check`        | lint + format:check + typecheck           |

## Stack

Next.js 16 · React 19 · TypeScript 6 · Tailwind CSS 4 · Motion · next-themes · Lucide React · clsx + tailwind-merge · ESLint · Prettier · Playwright.

Animation (installed, not yet used in the site): Motion · GSAP + @gsap/react · Lenis · Hairline. See [Animation guidelines](docs/ANIMATION_GUIDELINES.md).

## Claude Code skills

Project skills are committed in `.claude/skills` and pinned in `skills-lock.json`. Restore them with:

```bash
pnpm dlx skills@1.10.1 install
```

| Source                        | Skills                                                                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| greensock/gsap-skills         | gsap-core, -timeline, -scrolltrigger, -plugins, -utils, -react, -performance                                                         |
| emilkowalski/skills           | emil-design-eng, animate, choreograph, review-animations, find-animation-opportunities, animation-performance                        |
| MengTo/Skills                 | animation-systems, animation-on-scroll, cinematic-scroll-storytelling, masked-reveal, staggered-word-reveal, optimize-web-animations |
| ibelick/skills                | baseline-ui, fixing-motion-performance                                                                                               |
| vercel-labs/agent-skills      | vercel-react-best-practices, vercel-composition-patterns, web-design-guidelines                                                      |
| addyosmani/web-quality-skills | accessibility, core-web-vitals                                                                                                       |

Not in the project lockfile (provided by personal Claude plugins here); other developers can add them:

```bash
# in Claude Code
/plugin install frontend-design@claude-plugins-official
# Hairline skills (skip if you already have them as plugins)
pnpm dlx skills@1.10.1 add lucasmarkes/hairline --skill hairline-create hairline-adopt -a claude-code --copy
```

Selection rules: [CLAUDE.md](CLAUDE.md). `impeccable` is intentionally not installed ([Decisions](docs/DECISIONS.md)).

## Structure

```text
src/app        routes and layouts
src/features   feature modules (home)
src/shared     config, lib, providers
src/styles     tokens and global styles
tests/e2e      Playwright tests
docs           project documentation
```

## Documentation

[Overview](docs/PROJECT_OVERVIEW.md) · [Architecture](docs/ARCHITECTURE.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Animation](docs/ANIMATION_GUIDELINES.md) · [Coding standards](docs/CODING_STANDARDS.md) · [Decisions](docs/DECISIONS.md) · [Agent instructions](AGENTS.md) · [Claude Code](CLAUDE.md)
