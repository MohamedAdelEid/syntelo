# Animation Guidelines

Principle: **High Motion, Low Visual Noise.** Motion is purposeful and consistent, and never costs accessibility, readability or performance.

## Status

Libraries are **installed**. The custom cursor is the first shared motion component.

The root layout also renders the initial wordmark intro. Seven cropped windows preserve the original SVG artwork while CSS sequences the letters from first paint. The overlay fades into the already-rendered route and is skipped for reduced motion and forced colors.

The announcement scrolls out in normal document flow before the sticky desktop header expands. The home eyebrow uses one scoped GSAP tween to control row visibility, vertical movement, and the centered background width. Each iteration derives the full state of both rows from the same progress value, including when the last message hands off to the first. It measures row sizes on resize and pauses outside the viewport, in hidden tabs, or when the reader toggles the pill. Reduced motion displays the first message as static text.

The inline hero showcase renders a three-card stack before hydration. Coordinated CSS keyframes lift the two visible layers while the outgoing card fades, moves behind the stack at zero opacity, and slides into the rear slot. The media is sharp in front and progressively blurred on the two lower layers. Rotation and muted video playback pause offscreen, in hidden tabs, and while the link is hovered or keyboard-focused. Reduced motion keeps the first card at the front.

The Inline Showcase description fades and rises once as the wordmark intro clears. Inline service links fade in a teal border and surface over their resting outline, with contextual captions supplied to the shared cursor. Its CTA links enter just behind the description with a short stagger; keyboard focus shows an immediate outline, and reduced motion applies surface changes immediately.

System Board runs one CSS entrance on the same clock as the wordmark intro, which fades between 690 and 930 ms. Eyebrow at 760 ms (520 ms fade and rise), headline at 820 ms (760 ms masked rise), description at 1000 ms (600 ms fade and rise), and the hand-drawn stroke under the accented word at 1380 ms (520 ms clip reveal in the writing direction). The illustration's own layered sequence starts at 820 ms (grounded parts land from the core outward, floating layers follow from higher up, connections draw last) and is released at 2720 ms, and the header items follow the intro's departure. `system-board-entrance.tsx` marks the first run so that returning to Home shows the copy immediately. The supplied frame loop handles pointer, focus and signal feedback. After the entrance it also eases in a slow idle state (`ambient.ts`: layer drift, column ripple, parallax sway, connection flow, port pulse), rendered at about 20 fps when nothing else moves; a chosen structure holds almost still. The loop sleeps when the board is offscreen or the tab is hidden. The idle state has no visible pause control yet. Reduced motion and forced colors show everything assembled.

## Ownership

Pick the simplest tool that does the job. Never let two engines control the same property of the same element.

| Tool                               | Use for                                                                                                                                                   |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CSS                                | Hover/focus states, basic transitions, light decorative effects                                                                                           |
| Motion (`motion/react`)            | Component animation, micro-interactions, layout, enter/exit, gestures, springs, simple in-view reveals. Do not add `framer-motion` as a direct dependency |
| GSAP + `@gsap/react`               | Complex timelines and sequencing, text and SVG path animation, coordinated multi-element work                                                             |
| ScrollTrigger                      | Scroll-linked timelines, scrubbing, justified pinning, parallax, scroll storytelling                                                                      |
| Lenis                              | Smooth scrolling, only when a designed experience benefits. Not active                                                                                    |
| Hairline (`@lucasmarkes/hairline`) | Lightweight pointer-responsive SVG technical illustrations                                                                                                |

SVG before WebGL.

## Architecture

- Shared tokens: `shared/lib/motion/tokens.ts`. Add `variants.ts`, `gsap.ts`, `shared/components/motion` or `shared/components/illustrations` only when real code needs them.
- Keep feature motion with its owning slice or variant. Hero keyframes are registered by the Tailwind entry from the Hero slice. Expanding Dock owns its GSAP timeline and mounts it through the active Header variant.
- Keep client boundaries at the animated leaf. Never import animation libraries into a layout or a whole page just in case.

### GSAP

- All plugins ship in the `gsap` package (`gsap/ScrollTrigger`, `gsap/SplitText`, `gsap/Flip`, `gsap/DrawSVGPlugin`, `gsap/MorphSVGPlugin`, `gsap/ScrollToPlugin`, `gsap/Observer`, `gsap/CustomEase`, `gsap/Draggable`, `gsap/InertiaPlugin`). Never install plugin look-alike packages.
- Import and `registerPlugin` only what the client component uses. Create animations inside `useGSAP` with a `scope`; wrap event-handler tweens in `contextSafe`.
- Do not use ScrollSmoother together with Lenis.
- GSAP is under GreenSock's "Standard no-charge" license, not an OSS license.

### Lenis (when introduced)

One RAF driver: `autoRaf: false`, driven by `gsap.ticker`, with `lenis.on("scroll", ScrollTrigger.update)`. Remove ticker callbacks and call `destroy()` on unmount. Keep keyboard scrolling and anchor links working, include `lenis/dist/lenis.css`, and do not enable it under reduced motion.

### Hairline

`@lucasmarkes/hairline/react` is already a client module, so Server Components can render its figures directly. A figure fills its parent at 5:4; reserve that space to avoid layout shift.

## Accessibility and performance (mandatory)

- Respect `prefers-reduced-motion`. The CSS safety net does **not** stop JavaScript animation: use `MotionConfig reducedMotion="user"` or `useReducedMotion` for Motion, and `gsap.matchMedia()` for GSAP.
- Content is visible and usable without animation; never hide critical above-the-fold content while waiting for initialization.
- Keep semantic HTML and keyboard access; split text (SplitText) must remain readable by assistive technology.
- Prefer `transform` and `opacity`; avoid layout thrashing, layout shift and broad `will-change`.
- Stop offscreen loops; clean up listeners, observers, timelines and RAF callbacks.
- Adapt to screen size and input type; lazy-load expensive visuals; stay server- and static-first.
- Targets: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1, Lighthouse 90+ where reasonable.

## Avoid

Generic AI aesthetics, gratuitous gradients/glow/glassmorphism, animating everything, repetitive reveals, heavy bounce/elastic, distracting loops, scroll hijacking, unrequested preloaders, horizontal scrolling or parallax.

## Deferred (approved, not installed)

Three.js, React Three Fiber, Drei, React Three Postprocessing, Rive, Lottie, WebGL/shader libraries.

## Custom cursor

The root layout mounts one decorative Shared client component. Unlabeled targets display You. A labeled target can supply a portfolio-style accent with `data-cursor-color`. The optional `data-cursor-type="link"` switches to a pointing hand with the same fill, outline, and motion. Use short action labels such as `<a href="/work" data-cursor-label="View work">Projects</a>`. Apply `data-cursor-native` to a region needing a native cursor, including resize or drag surfaces. Editable fields and native controls automatically retain platform behavior.

Only a hovering fine mouse pointer activates the overlay. The entry script captures real mouse events before hydration. On reload, the native cursor stays visible until the new document receives mouse input, which prevents two visible pointers when the browser still displays the native cursor. A mouse press activates the custom cursor without requiring movement. Reduced motion, forced colors, touch input, pointer exit, native controls and browser drag operations restore native behavior. Delegated events change the caption immediately. A single settling frame loop updates transforms, and the pill sizes to its text. The arrow and label retain the portfolio’s separate easing factors and velocity tilt. The label offset is 18 px. Theme colors come from the cursor tokens.
