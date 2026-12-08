# Design System

## Architecture

Tailwind CSS v4, CSS-first. All tokens live in [src/styles/tokens.css](../src/styles/tokens.css): CSS variables in `:root` / `.dark`, exposed to Tailwind through `@theme inline`. Do not duplicate tokens in JS or other CSS files.

Apply tokens through Tailwind utilities. Keep custom CSS in the shared stylesheets for rules that utilities cannot express cleanly, such as keyframes and global browser rules.

Stylesheet entry `src/styles/globals.css` imports `fonts.css`, `tokens.css` and `animations.css`. Component typography uses Tailwind utilities. The document scrollbar uses theme-aware thumb colors in `tokens.css` and native browser controls.

## Themes

The light theme pairs a `#EFEFEF` page with a white `header-surface`. The dark theme pairs a `#101214` page with a header surface lightly tinted toward the foreground. The System Board uses the page background for its plate fills and the hero illustration tokens for ink, accent, and keyboard focus.

`next-themes` with `attribute="class"`, system preference by default, `disableTransitionOnChange`, and `suppressHydrationWarning` on `<html>`. Dark variant: `@custom-variant dark` keyed on `.dark`. Verified by Playwright (system and persisted dark).

## Semantic tokens

Colors and radii (placeholders): `background`, `foreground`, `primary(-foreground)`, `secondary(-foreground)`, `muted(-foreground)`, `border`, the `--radius` scale. Layout: `--container-content`, `--container-header`, `--container-prose`, `--spacing-gutter`.

## Layout

| Token                   | Value                       | Role                                    |
| ----------------------- | --------------------------- | --------------------------------------- |
| `--layout-content`      | 86rem                       | Widest content box, gutters included    |
| `--layout-gutter`       | `clamp(1.25rem, 4vw, 3rem)` | Inline padding                          |
| `--layout-header`       | content + 4rem              | Widest header surface                   |
| `--layout-header-inset` | 0.5rem, 1rem from 64rem     | Gap between viewport and header surface |

Use `container` on the header and on section content wrappers to align their edges. A surface that is itself inset from the viewport sets `--container-inset` to that distance, and the containers inside it stay aligned with the page. Put full-width backgrounds on the enclosing section.

## Typography

| Family           | Language | Weights                     | License               |
| ---------------- | -------- | --------------------------- | --------------------- |
| Geist (variable) | English  | 100–900, upright and italic | SIL OFL 1.1           |
| Thmanyah Sans    | Arabic   | 300, 400, 500, 700, 900     | thmanyah Font License |

**Assets** live in `src/assets/fonts/<language>/<family>/` with their license. The Geist WOFF2 files are lossless repackagings of the supplied variable TTFs. The Thmanyah WOFF2 files are the supplied ones, byte for byte. The delivery folders in the project root remain the originals.

**Licensing.** The thmanyah license allows web embedding only as part of a compiled or packaged product and forbids offering the files for standalone download or redistribution. Keep them out of `public/` (the build emits hashed assets) and out of public repositories. Any web font can still be extracted by a determined visitor, so confirm this use with ask@thmanyah.com before launch.

**Registration** happens only in [fonts.css](../src/styles/fonts.css): `@font-face` with `font-display: swap`, plus metric-matched Arial and Tahoma fallbacks. A face downloads only when text uses it. The root layout preloads the Geist upright file alone, imported with `turbopackModuleType: "asset"` so its URL matches the stylesheet's. Do not add a global Turbopack rule for `woff2`: it stops `url()` rewriting in CSS.

**Selection** follows the `lang` attribute in [tokens.css](../src/styles/tokens.css). Components use `font-sans` (default) or `font-display`, and one type role:

| Utility        | Use                         |
| -------------- | --------------------------- |
| `text-display` | Hero headline               |
| `text-heading` | Section headings            |
| `text-title`   | Sub-headings                |
| `text-lead`    | Introductory paragraphs     |
| `text-body`    | Body copy                   |
| `text-nav`     | Navigation                  |
| `text-button`  | Buttons                     |
| `text-label`   | Supporting labels, eyebrows |
| `text-caption` | Captions                    |

A role sets size, line height, letter spacing and weight. Arabic gets taller leading, no tracking, bold (700) where English uses 600, and slightly larger small sizes. Synthesis is disabled for Arabic. Register a new role in `cn()` as well, or class merging will treat it as a color.

**Adding a family:** put the files and license under `src/assets/fonts/<language>/<family>/`, add the faces to `fonts.css`, add a `--typeface-<family>` stack in `tokens.css`, and point `--typeface-sans` or `--typeface-display` at it for that language. Components do not change.

The home eyebrow uses `bg-eyebrow-background` for a slightly deeper neutral surface in light mode and the muted surface in dark mode.

The home CTAs use a soft vertical brand-teal gradient with navy text for the primary action and a theme-aware neutral surface for the secondary action. Only the secondary action carries a directional arrow, mirrored in RTL. Surface and focus colors come from the hero action tokens.

## Design direction

Modern, minimal, premium; strong hierarchy and intentional typography. Motion follows [ANIMATION_GUIDELINES.md](ANIMATION_GUIDELINES.md). Final colors, fonts and identity require explicit approval; skills do not decide them.

## Pending (Phase 02)

Brand colors, spacing scale, component primitives. Older headings and the Inline Showcase variant still set their own sizes; move them to type roles when they are next designed. Class composition: `cn()` from `@/shared/lib/cn`.

## Brand artwork

The non-public `Syntelo-logo-files/` directory holds the original delivery. SVGs are the editable vector masters, including outlined lettering. The supplied ZIP remains intact. Keep its README with the artwork for clear space, minimum sizes and font licensing.

| Family            | SVG canvas      | Approved variants                                |
| ----------------- | --------------- | ------------------------------------------------ |
| Horizontal lockup | 894.96 × 206    | primary, reversed, navy, black, white            |
| Stacked lockup    | 422.99 × 349.5  | primary, reversed, black, white                  |
| Wordmark          | 672.96 × 164.83 | navy, black, white                               |
| Brand mark        | 170 × 206       | primary, reversed, navy, black, white, on-teal   |
| Small brand mark  | 172 × 210       | primary, reversed                                |
| App tile          | 256 × 256       | navy, teal, white field with transparent corners |
| Favicon           | 256 × 256       | navy tile                                        |
| Pattern           | 1200 × 720      | light, navy, teal full backgrounds               |

`public/brand/logos/` groups SVG variants under horizontal/, stacked/, and wordmark/. Each filename identifies the ink. `public/brand/icons/` contains the SVG favicon and the 180 px Apple touch icon. Transparent marks live in public/brand/marks/standard/ and public/brand/marks/small/. Production copies retain the master bytes. Filenames describe family, cut and ink. Primary corresponds to the original colour export. Reversed uses white and teal. On-teal uses white and navy on a transparent field.

The 14 PNG exports retain alpha: horizontal 1600 × 369 (colour, reversed, black, white), stacked 1600 × 1323 (colour, reversed), wordmark 1600 × 392 (navy, white), symbol 846 × 1024 (colour, reversed, black, white), and app tile 1024 square (navy, teal). Keep these for raster-only destinations. The favicon kit includes transparent-corner PNG tiles at 16, 32, 48, 180, 192 and 512 px, a 16/32/48 ICO and a byte-identical copy of the SVG favicon. Patterns and alternate app tiles stay with the masters until needed.

Import `Logo` and `BrandMark` from `@/shared/components/brand/logo`. Both are Server Components. `<Logo />` follows the site's theme class and selects primary or reversed. Wordmarks select navy or white. Use `<Logo layout="stacked" variant="white" />` on a fixed dark surface, or `<BrandMark small height={20} alt="" />` beside an accessible brand name. The small cut is intended for 16–24 px. Allow clear space equal to the dot diameter.
