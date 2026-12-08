@AGENTS.md

## Styling

Use Tailwind utilities and variants throughout the project. Keep design tokens in `src/styles/tokens.css` and reserve shared CSS for framework configuration, keyframes, and essential browser-wide rules. Avoid CSS modules and custom classes when utilities suffice. Reserve inline styles for animation and runtime values that utilities cannot represent. Remove obsolete rules when migrating styles.

## Typography and fonts

Organize font assets by language and family under `src/assets/fonts/`, keeping each license beside its files. Register every face in `src/styles/fonts.css`, the one stylesheet exception to Tailwind-first styling. Manage font selection through the typography tokens in `src/styles/tokens.css`; components never register fonts or hardcode families. Integrate a new family into this architecture instead of adding a parallel one. Avoid duplicated font files, external font requests, and artificial weights. Do not apply letter-spacing to Arabic.

## Vertical slices and design variants

Organize each feature by section or capability. Compose sections through small slice entry points. Keep presentation, interactions, motion, configuration, types, and utilities with their actual owner. Create folders when a responsibility needs one. Use focused components and keep browser code within the smallest interactive boundary.

Name each design variant for its layout or interaction. Give it its own composition and keep design-specific components, hooks, and motion beside it. Select the active design from a single server-only entry with one variant import. Reuse pieces inside the owning slice and promote code to global Shared when it serves independent features or site-wide UI.

## Localization

Use the existing locale store and paired English and Arabic JSON resources scoped to the feature, slice, shared component, or design variant that owns the copy. Resolve navigation and service names by stable IDs. Localize visible text, accessibility labels, and cursor captions. Keep routes, media, animation settings, and identifiers in code. Preserve RTL and LTR layouts and keyboard interaction.

## Design approval

Do not introduce final colors, fonts, brand identity, page content or new visual experiences without explicit approval. Skills are references; they never override the approved direction.

## Skill routing

Load only what the task needs.

| Task                         | Skills                                                                                                                                                            |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New visual interface         | `frontend-design` (user plugin)                                                                                                                                   |
| Micro-interactions, Motion   | `animate`, `emil-design-eng`                                                                                                                                      |
| Motion planning and review   | `choreograph`, `find-animation-opportunities`, `review-animations` (user-invoked only)                                                                            |
| GSAP                         | `gsap-core`, `gsap-timeline`, `gsap-react`, `gsap-plugins`, `gsap-utils`                                                                                          |
| Scroll experiences           | `gsap-scrolltrigger`, `animation-on-scroll`, `cinematic-scroll-storytelling`                                                                                      |
| Reveals, motion systems      | `masked-reveal`, `staggered-word-reveal`, `animation-systems`                                                                                                     |
| Technical illustrations      | `hairline-create`, `hairline-adopt` (user plugins)                                                                                                                |
| Code and performance review  | `vercel-react-best-practices`, `vercel-composition-patterns`, `animation-performance`, `fixing-motion-performance`, `gsap-performance`, `optimize-web-animations` |
| UI quality and accessibility | `baseline-ui`, `web-design-guidelines`, `accessibility`, `core-web-vitals`                                                                                        |

`impeccable` is **not installed** pending approval (see [docs/DECISIONS.md](docs/DECISIONS.md)). Do not install it without asking.

## Conflicts

Priority: 1) explicit user requirements and approved design decisions, 2) project architecture and coding standards, 3) official framework/library docs, 4) specialized skills, 5) general design advice. Skill advice to add dependencies, preloaders, scroll hijacking or run external tools does not apply without approval.
