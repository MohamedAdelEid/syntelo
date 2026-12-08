# Project Overview

**Syntelo** is a technology company and software engineering studio. This repository is its marketing website.

## Status

Phase 01 (foundation) is complete: tooling, architecture, theme plumbing and a neutral entry page. No site design, branding or content exists yet.

## Stack (implemented)

Next.js 16 (App Router, `src/`), React 19, TypeScript 6 (strict), Tailwind CSS 4, Motion, next-themes, Lucide React, clsx + tailwind-merge, ESLint, Prettier, Playwright, pnpm.

Installed for later use (no features built with them yet): GSAP 3.15 with `@gsap/react`, Lenis, Hairline, and Claude Code agent skills.

## Phases

| Phase | Scope                                            | Status  |
| ----- | ------------------------------------------------ | ------- |
| 01    | Foundation and architecture                      | Done    |
| 01.1  | Creative development, motion and AI skills setup | Done    |
| 02    | Design system (brand, typography, tokens)        | Planned |
| 03+   | Pages, sections, illustrations, motion, content  | Planned |

## Deferred dependencies

Three.js, React Three Fiber/Drei/Postprocessing, Rive, Lottie, WebGL/shader libraries, next-intl, Zod, React Hook Form and headless UI primitives are approved but **not installed**. Add each only when a feature needs it, and record it in [DECISIONS.md](DECISIONS.md).
