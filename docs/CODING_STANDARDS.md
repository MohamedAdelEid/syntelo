# Coding Standards

## Naming

kebab-case files and folders; PascalCase components and types; camelCase variables and functions.

## Exports and imports

Named exports by default; default exports only where Next.js requires them (pages, layouts, route files). Use `@/` for cross-directory imports and relative paths within a feature. Use `import type` for types. Respect the dependency rules in [ARCHITECTURE.md](ARCHITECTURE.md).

## TypeScript

Strict mode. No `any`, no unsafe assertions, no `@ts-ignore` or lint suppression to pass checks.

## Components

Use Server Components by default and keep each client boundary around the smallest part that needs browser APIs, a subscription, or interaction. Give each component one responsibility. Keep a feature or slice public entry narrow and prefer direct imports for its internals.

Group substantial page sections as vertical slices. Colocate presentation, interactions, configuration, types, and motion at the lowest owner that uses them. Extract pure utilities and shared types when they have a separate responsibility. Use descriptive design names, explicit compositions, and one server-only active selection per slice. Keep animation cleanup with the component or hook that starts it.

## Localization

Store translatable text in paired English and Arabic JSON dictionaries. Give messages stable semantic keys and colocate the resources with the feature, slice, shared component, or variant that owns the copy. Include accessible names, alt text where meaningful, cursor captions, and metadata copy. Resolve shared labels from their owner and keep URLs, media paths, identifiers, and timings in TypeScript or CSS. Use the existing locale store and direction-aware utilities. Keep switches and disclosures operable with the keyboard in both directions.

## Styling

Use Tailwind utilities and variants for component, layout, responsive, theme, and interaction styles. Store semantic tokens in `src/styles/tokens.css` as the single source of truth. Keep `globals.css` for imports, framework configuration, and essential browser-wide rules. `fonts.css` is the one dedicated exception: it holds font registration only. Use `font-sans`, `font-display` and the `text-<role>` type utilities from the design system. Add custom CSS only when utilities cannot express a rule cleanly, and remove superseded rules after a migration. Avoid CSS modules, custom classes, and static inline styles when utilities suffice. Runtime values for animation or caller-provided dimensions may use CSS variables, inline styles, or direct DOM writes.

## Animation code

Client Components at the animated leaf; GSAP only through `useGSAP` with a scope; import only the plugins used; clean up everything created outside it. Do not hand-edit vendored skills in `.claude/skills`.

## Testing and quality

Playwright e2e in `tests/e2e`. Run `pnpm check` (lint, format check, typecheck) before finishing work; also run `pnpm build` and `pnpm test:e2e` for behavior changes. ESLint handles correctness and boundaries; Prettier (with Tailwind class sorting) handles formatting.
