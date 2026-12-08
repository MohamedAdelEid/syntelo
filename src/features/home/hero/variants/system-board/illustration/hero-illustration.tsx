"use client";

import Link from "next/link";
import { type CSSProperties, type MouseEvent, useRef, useState } from "react";
import { routes } from "@/shared/config/navigation";
import { useLocale } from "@/shared/lib/locale";
import { serviceMessages } from "@/shared/locales/services/messages";
import { siteNavigationMessages } from "@/shared/locales/site/navigation-messages";
import ar from "../locales/ar.json";
import en from "../locales/en.json";
import { r2 } from "./geometry";
import { TAB_ORDER } from "./illustration.config";
import type { DestinationId } from "./illustration.types";
import { type Part, SCENE } from "./scene";
import { entrance, useIllustrationMotion } from "./use-illustration-motion";
import "./hero-illustration.css";

const messages = { en, ar };
const VB = SCENE.viewBox;
const pct = (x: number, y: number) => ({
  left: `${r2(((x - VB.x) / VB.w) * 100)}%`,
  top: `${r2(((y - VB.y) / VB.h) * 100)}%`,
});
const clipOf = (pts: readonly (readonly [number, number])[]) =>
  `polygon(${pts.map(([x, y]) => `${r2(((x - VB.x) / VB.w) * 100)}% ${r2(((y - VB.y) / VB.h) * 100)}%`).join(", ")})`;

/**
 * Entrance choreography (ms from the illustration's start). Grounded parts land
 * first, nearest the core first, with shrinking gaps; anything that floats
 * arrives a beat later and travels further, as if lowered into place.
 */
const DELAY: Record<DestinationId, number> = {
  about: 0,
  services: 70,
  insights: 120,
  work: 150,
};
const layerEntrance = (id: DestinationId, z: number) => {
  const floats = z > 1;
  return {
    "--syn-ldelay": `${DELAY[id] + (floats ? 110 + Math.round(z * 2.2) : 0)}ms`,
    "--syn-lrise": `${-(floats ? 18 + Math.round(z * 0.22) : 12)}px`,
  } as CSSProperties;
};

function Paths({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((p, i) => (
        <path key={i} d={p.d} className={p.cls} data-key={p.key} />
      ))}
    </>
  );
}

const isPlainClick = (e: MouseEvent) =>
  e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/**
 * Syntelo's hero illustration: a system board where an engineering core routes
 * signals to Services, Work and Insights. Each structure is a real link.
 */
export function HeroIllustration() {
  const locale = useLocale();
  const labels = {
    ...siteNavigationMessages[locale],
    services: serviceMessages[locale].label,
  };
  const rootRef = useRef<HTMLElement>(null);
  const engine = useIllustrationMotion(rootRef);
  const [enter] = useState(() => (entrance.played ? "off" : "run"));

  const frameStyle: CSSProperties = { aspectRatio: `${VB.w} / ${VB.h}` };

  return (
    <nav
      ref={rootRef}
      aria-label={messages[locale].navigationLabel}
      className="relative mx-auto w-full max-w-[44rem] text-(--hero-illustration-ink) lg:me-0"
      data-system-board
      data-enter={enter}
    >
      <div className="relative w-full" style={frameStyle}>
        <svg
          className="syn-scene pointer-events-none absolute inset-0 size-full overflow-visible"
          viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
          aria-hidden="true"
          focusable="false"
        >
          {/* the board: the foundation everything is engineered on */}
          <g className="syn-e-board">
            <Paths parts={SCENE.board} />
          </g>
          <g className="syn-e-marks">
            <Paths parts={SCENE.marks} />
          </g>

          {/* connections, routed from the core */}
          {SCENE.modules.map((m) => {
            if (!m.trace) return null;
            const via = SCENE.vias[m.id];
            const style = {
              "--syn-delay": `${DELAY[m.id]}ms`,
            } as CSSProperties;
            return (
              <g key={m.id} style={style}>
                <path
                  d={m.trace.bus}
                  className="syn-trace syn-e-trace"
                  pathLength={1}
                />
                <path d={m.trace.d} className="syn-flow" pathLength={1} />
                <path
                  d={m.trace.d}
                  className="syn-trace-on"
                  pathLength={1}
                  data-trace-on={m.id}
                />
                <path
                  d={m.trace.d}
                  className="syn-signal"
                  pathLength={1}
                  data-signal={m.id}
                />
                <path d={via.start} className="syn-via syn-e-via" />
                <path
                  d={via.ring}
                  className="syn-via syn-e-via"
                  data-via={m.id}
                />
              </g>
            );
          })}

          {/* the four structures, back to front */}
          {SCENE.modules.map((m) => {
            const style = {
              "--syn-delay": `${DELAY[m.id]}ms`,
            } as CSSProperties;
            const top = m.layers[m.layers.length - 1].z;
            return (
              <g key={m.id} className="syn-mod" data-mod={m.id} style={style}>
                <path
                  d={m.footprint}
                  className="syn-print syn-e-print"
                  data-always={m.id === "work" ? "" : undefined}
                />
                <g className="syn-e-layer" style={layerEntrance(m.id, top)}>
                  <Paths parts={m.ground} />
                </g>
                <g data-move={m.id}>
                  <g
                    className="syn-e-layer"
                    style={layerEntrance(
                      m.id,
                      m.layers[Math.min(1, m.layers.length - 1)].z,
                    )}
                  >
                    <Paths parts={m.under} />
                  </g>
                  {m.layers.map((l, i) => (
                    <g
                      key={i}
                      className="syn-e-layer"
                      style={layerEntrance(m.id, l.z)}
                    >
                      <g data-layer={`${m.id}-${i}`}>
                        <Paths parts={l.parts} />
                      </g>
                    </g>
                  ))}
                </g>
                <path d={m.hit} className="syn-focus" />
              </g>
            );
          })}
        </svg>

        {/* HTML links keep their hit areas on the resting silhouettes. */}
        <div className="pointer-events-none absolute inset-0">
          {TAB_ORDER.map((id) => {
            const index = SCENE.modules.findIndex((part) => part.id === id);
            const structure = SCENE.modules[index];
            return (
              <Link
                key={id}
                href={routes[id]}
                data-cursor-label={labels[id]}
                data-cursor-type="link"
                className="absolute inset-0 scroll-mt-32 outline-none"
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch")
                    engine.current?.setHover(id);
                }}
                onPointerLeave={() => {
                  engine.current?.setHover(null);
                  engine.current?.press(null);
                }}
                onPointerDown={() => engine.current?.press(id)}
                onPointerUp={() => engine.current?.press(null)}
                onPointerCancel={() => engine.current?.press(null)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible"))
                    engine.current?.setFocus(id);
                }}
                onBlur={() => engine.current?.setFocus(null)}
                onClick={(event) => {
                  if (isPlainClick(event)) engine.current?.fire(id);
                }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-auto absolute inset-0"
                  style={{
                    clipPath: clipOf(structure.hitPts),
                    zIndex: index + 1,
                  }}
                />
                <span
                  className="syn-label"
                  data-label={id}
                  data-place={structure.labelPlace}
                  style={pct(structure.label[0], structure.label[1])}
                >
                  <span
                    className="size-[5px] shrink-0 rounded-full bg-(--hero-illustration-accent)"
                    data-label-dot
                    aria-hidden="true"
                  />
                  {labels[id]}
                  <svg
                    className="syn-label-arrow size-[9px] shrink-0 opacity-55 rtl:-scale-x-100"
                    viewBox="0 0 10 10"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 5h6M5.5 2.5 8 5 5.5 7.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
