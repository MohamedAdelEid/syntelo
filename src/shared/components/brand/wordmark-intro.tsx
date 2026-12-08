import type { CSSProperties } from "react";

// Cuts through the whitespace between outlines in the master SVG's viewBox.
const cuts = [0, 92, 212, 327, 403, 516, 562, 672.96];
const starts = [0, 58, 111, 159, 203, 243, 280];

export function WordmarkIntro() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 hidden place-items-center bg-background motion-safe:grid motion-safe:animate-wordmark-depart print:hidden forced-colors:hidden"
      data-wordmark-intro=""
      aria-hidden="true"
    >
      <svg
        className="h-auto w-[clamp(11rem,22vw,17rem)]"
        viewBox="0 0 672.96 164.83"
      >
        <defs>
          <image
            id="intro-ink-light"
            href="/brand/logos/wordmark/navy.svg"
            width="672.96"
            height="164.83"
          />
          <image
            id="intro-ink-dark"
            href="/brand/logos/wordmark/white.svg"
            width="672.96"
            height="164.83"
          />
        </defs>
        {starts.map((delay, index) => {
          const left = cuts[index];
          const width = cuts[index + 1] - left;
          return (
            <svg
              key={left}
              x={left}
              width={width}
              height="164.83"
              overflow="hidden"
              style={{ "--start": `${delay}ms` } as CSSProperties}
            >
              <g className="animate-wordmark-arrive transform-fill">
                <svg width={width} height="164.83" overflow="hidden">
                  <use
                    href="#intro-ink-light"
                    x={-left}
                    className="dark:hidden"
                  />
                  <use
                    href="#intro-ink-dark"
                    x={-left}
                    className="hidden dark:inline"
                  />
                </svg>
              </g>
            </svg>
          );
        })}
      </svg>
    </div>
  );
}
