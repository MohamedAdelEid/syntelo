/**
 * Hand-drawn strokes: one long pull, then a crossed double finish. Drawn in
 * the writing direction and sized in em, so it follows the word at any size.
 */
const strokes = [
  "M12 86C150 62 340 40 548 30",
  "M628 26C745 12 880 20 990 40",
  "M634 102C735 62 875 58 992 98",
  "M636 100C672 74 710 48 752 24",
];

export function HeadlineUnderline() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1000 120"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      className="pointer-events-none absolute inset-x-0 top-[1.07em] h-[0.15em] w-full overflow-visible text-brand-teal group-data-[enter=run]/hero:motion-safe:animate-board-underline rtl:top-[1.13em] rtl:-scale-x-100 forced-colors:animate-none"
    >
      {strokes.map((path) => (
        <path
          key={path}
          d={path}
          vectorEffect="non-scaling-stroke"
          className="[stroke-width:max(2px,0.034em)]"
        />
      ))}
    </svg>
  );
}
