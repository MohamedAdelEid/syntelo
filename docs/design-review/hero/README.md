# Hero creative review

Status: proposals only. Apart from the illustration swap, nothing in the Hero has changed. The concept images are temporary CSS overrides on the live page, so fonts, copy and illustration are real, but they are sketches, not finished builds.

## Verdict

Well built, but quiet. It is minimal and readable, and the headline is strong. It does not yet feel distinctive or alive.

| Quality                    | Assessment                                                        |
| -------------------------- | ----------------------------------------------------------------- |
| Modern, clean              | Yes                                                               |
| Premium                    | Partly. Type is confident; surfaces and colour feel like defaults |
| Distinctive                | No. Remove the logo and it could be any software studio           |
| Expressive, alive          | Partly. The new idle motion helps, but moves at most a few pixels |
| Says "engineering company" | Yes in the headline and illustration, weakly in everything else   |

![Current, light](now-light.jpg)
![Current, dark](now-dark.jpg)

## Why it reads flat

1. **The neutrals have no brand in them.** Page, text greys and borders are zero-chroma (`#EFEFEF`, `oklch(x 0 0)`; dark `#101214`). Navy appears only as ink, never as a surface.
2. **Teal is rationed to scraps.** A 6px eyebrow dot, an underline, one button and a roughly 10px dot in the illustration.
3. **No figure and ground.** The illustration is thin grey lines on grey. It is the largest object on screen and the lightest in weight; in dark mode it nearly disappears.
4. **Two primary buttons compete.** "Let's talk" (black) has more contrast than "Start a project" (teal), with the same arrow.
5. **Two visual languages.** A hand-drawn scribble under "business" sits beside a precision engineering drawing.
6. **Loose composition.** At 1440×900 the content ends near y=680 and the rest is empty, yet the page still scrolls 88px (`min-h-dvh` below the header).
7. **The eyebrow adds noise.** Three generic lines rotate, and mid-transition the longer one is visibly cut off.
8. **The illustration hides that it is navigation.** Desktop shows no labels until hover. On hover the name then appears twice: the board label and the cursor pill.

## Three directions

### A. Tinted Precision (smallest change)

Same layout. Neutrals take a teal-navy tint, teal moves into the illustration's top faces and connections, the accent word is coloured, the scribble goes, the button is flat.

![A light](a-light.jpg)
![A dark](a-dark.jpg)

Good: low risk, immediately more branded. Weak: composition stays the same, so it is still polite.

### B. Navy Stage (recommended)

The illustration gets its own full-height navy surface with an engineering grid. Labels are always visible. The accent becomes a straight measured rule.

![B light](b-light.jpg)
![B dark](b-dark.jpg)
![B Arabic](b-ar.jpg)
![B mobile](b-mobile.jpg)

Good: strong contrast and a recognisable silhouette, navy and teal both do real work, and it stays minimal. Weak: the split panel is a familiar pattern; dark mode is much less dramatic than light; the panel needs the board to be larger than it is here.

### C. Blueprint Field (boldest)

Centred one-line headline, teal block on the accent word, drawing grid across the page, solid teal core.

![C light](c-light.jpg)
![C dark](c-dark.jpg)

Good: the most personality, and the largest illustration. Weak: part of the board falls below the fold at 1440×900, it needs separate Arabic and narrow-screen work, and the highlight block can read as marketing more than engineering.

### Recommendation

Build **B**, borrowing A's colour distribution inside the board (teal on one surface per structure, so colour maps to navigation). It answers the flatness directly without adding decoration.

## Proposed colour roles

These need your approval before they enter `tokens.css`.

| Role                      | Light     | Dark      | Contrast on page   |
| ------------------------- | --------- | --------- | ------------------ |
| Page                      | `#F3F6F5` | `#07151A` |                    |
| Ink                       | `#0F2C34` | `#FAFAFA` | AAA                |
| Secondary text            | `#47606A` | `#9DB3B7` | AA or better       |
| Stage surface             | `#0F2C34` | `#0F2C34` |                    |
| Teal fill, lines          | `#2BB4A4` | `#2BB4A4` |                    |
| Teal as text (light only) | `#0E6F66` | `#2BB4A4` | 5.5:1 on `#F1F5F4` |

Brand teal is only 2.2:1 on the current light page, so it must never be small text there. Navy on teal (5.7:1) is safe for the button.

## Element by element

| Before                                           | After                                                   | Why                                             |
| ------------------------------------------------ | ------------------------------------------------------- | ----------------------------------------------- |
| Gradient teal button, pale at one corner         | Flat `#2BB4A4`, navy label                              | The pale corner weakens the main action         |
| Black "Let's talk" beside teal "Start a project" | Navy in light, outline in dark                          | One primary per view. This is a header change   |
| Four-stroke scribble                             | One straight teal rule, `0.12em`                        | Matches the drawing language                    |
| `h1` without balancing                           | `text-balance`, check both languages                    | Prevents awkward line breaks                    |
| Three rotating eyebrow lines                     | One static line stating what you do                     | Less noise, no clipping, no hidden pause button |
| Board label and cursor pill both say "Services"  | Persistent board labels, no cursor caption on the board | Say it once                                     |
| Labels appear on hover only                      | Always visible, as on touch                             | Discoverable navigation                         |
| `min-h-dvh` on Home `main`                       | Subtract the header, or drop it                         | Removes the empty scroll                        |

**Typography:** keep Geist and Thmanyah Sans. The change worth testing is contrast between roles: a tighter, slightly larger headline and a shorter description (about two lines).

## Motion

### Entrance choreography

Today the headline and the board both lead: words start at 780ms and the board at 820ms, running to 2.7s. Proposed:

| Element              | Role       | Starts | Duration   | Motion                     |
| -------------------- | ---------- | ------ | ---------- | -------------------------- |
| Headline             | Lead       | 760ms  | 720ms      | Existing word rise         |
| Stage surface        | Decoration | 760ms  | 400ms      | Fade only                  |
| Description, actions | Support    | 980ms  | 500ms      | Existing rise, together    |
| Board assembly       | Support    | 1100ms | about 1.5s | Existing sequence, shifted |
| Accent rule          | Decoration | 1480ms | 400ms      | Clip reveal                |
| Eyebrow              | Static     |        |            | Present with the headline  |

Check on a recording that the board reads as following the headline, not as arriving late.

### Opportunities worth adding

| Location                       | Today                   | Purpose                   | Suggested motion                                                                                                                                                  |
| ------------------------------ | ----------------------- | ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary button hover and focus | Board ignores it        | Explanation               | Light all three connections from the core, as About does: 420ms `cubic-bezier(0.77, 0, 0.175, 1)`, retract 200ms. Fine pointers; colour only under reduced motion |
| End of first entrance          | Signals start at random | Delight, once per session | All three signals fire together once at the existing 520 units/s                                                                                                  |

Rejected: headline parallax (decoration on text being read), looping button shimmer (repeats forever, says nothing), animated gradient background (competes with the board), scroll effects (there is nothing below the Hero yet).

### To fix whichever direction wins

The new idle motion runs indefinitely beside the text. WCAG 2.2.2 and the interface guidelines expect a visible way to pause motion like this. It already stops offscreen, in hidden tabs, under reduced motion and in forced colours. A small pause control on the stage would cover the board and, if kept, the eyebrow.

## Interface guideline findings

- `variants/system-board/illustration/use-illustration-motion.ts` - autoplay motion over 5s has no pause control
- `components/hero-eyebrow.tsx:29` - pause button has an accessible name but no visible sign that it pauses
- `variants/system-board/system-board-copy.tsx:24` - `h1` lacks `text-balance`
- `app/layout.tsx` - no skip link, no `theme-color`

## To decide

1. Direction: A, B (recommended) or C.
2. Whether to adopt the tinted neutrals site-wide.
3. Whether the eyebrow stops rotating.
4. Whether the header button may change with the Hero.
