"use client";

/**
 * The illustration's motion engine.
 *
 * One requestAnimationFrame loop drives every spring and signal and writes
 * straight to the SVG through attributes — React never re-renders on pointer
 * movement. The loop runs only while something is moving, and sleeps when the
 * illustration is off-screen or the tab is hidden. CSS owns the entrance and
 * colour transitions; this engine owns positions and signals. No element is
 * animated by both.
 */

import { type RefObject, useEffect, useRef } from "react";
import { type AmbientFrame, ambientAt, createAmbientFrame } from "./ambient";
import { liftToScreen } from "./geometry";
import { createIdleDetails } from "./idle-details";
import { MOTION } from "./illustration.config";
import type { DestinationId } from "./illustration.types";
import { SCENE, dynamicPaths } from "./scene";
import { createSignals } from "./signals";
import { type Spring, spring, stepSpring } from "./spring";

const TRACED: DestinationId[] = ["services", "work", "insights"];
/** Height (world units) at which parallax reaches its full amplitude. */
const Z_FULL = 50;
/**
 * When the CSS entrance has fully landed: its 1900ms run after the 820ms
 * `--syn-enter-delay` that lets the headline lead (hero-illustration.css).
 */
const ENTRANCE_MS = 2720;

/**
 * Whether the entrance has already played in this page session. Lives in
 * module memory: it survives client-side navigation (so returning to the home
 * page does not replay it) and resets on a full reload, so the server and the
 * first client render always agree.
 */
export const entrance = { played: false };

interface ModuleRuntime {
  id: DestinationId;
  lift: number;
  act: Spring;
  prox: Spring;
  press: Spring;
  /** How much of the idle motion this structure shows (1 idle, low while chosen). */
  calm: Spring;
  /** Scratch buffer: total offset of each layer this frame. */
  zs: number[];
  center: readonly [number, number];
  group: SVGGElement | null;
  move: SVGGElement | null;
  layers: Array<{ el: SVGGElement; open: number; z: number }>;
  keyed: Map<string, SVGPathElement>;
  label: HTMLElement | null;
  last: {
    open: number;
    total: number;
    sx: number;
    sy: number;
    zs: number[];
    cols: number[];
  };
}

export interface IllustrationEngine {
  setHover(id: DestinationId | null): void;
  setFocus(id: DestinationId | null): void;
  press(id: DestinationId | null): void;
  /** Click / tap feedback: a fast signal along the connection. */
  fire(id: DestinationId): void;
}

function createEngine(root: HTMLElement): {
  api: IllustrationEngine;
  destroy(): void;
} {
  const vb = SCENE.viewBox;
  const q = <T extends Element>(sel: string) => root.querySelector<T>(sel);
  const qa = <T extends Element>(sel: string) =>
    Array.from(root.querySelectorAll<T>(sel));

  const reducedMq = window.matchMedia(
    "(prefers-reduced-motion: reduce), (forced-colors: active)",
  );
  const fineMq = window.matchMedia("(hover: hover) and (pointer: fine)");
  let reduced = reducedMq.matches;
  let fine = fineMq.matches;

  const mods = new Map<DestinationId, ModuleRuntime>();
  for (const m of SCENE.modules) {
    const keyed = new Map<string, SVGPathElement>();
    for (const el of qa<SVGPathElement>(`[data-mod="${m.id}"] [data-key]`)) {
      if (el.dataset.key) keyed.set(el.dataset.key, el);
    }
    mods.set(m.id, {
      id: m.id,
      lift: m.lift,
      act: spring(),
      prox: spring(),
      press: spring(),
      calm: spring(),
      zs: m.layers.map(() => 0),
      center: m.center,
      group: q<SVGGElement>(`[data-mod="${m.id}"]`),
      move: q<SVGGElement>(`[data-move="${m.id}"]`),
      layers: m.layers.flatMap((layer, index) => {
        const el = q<SVGGElement>(`[data-layer="${m.id}-${index}"]`);
        return el ? [{ el, open: layer.open, z: layer.z }] : [];
      }),
      keyed,
      label: q<HTMLElement>(`[data-label="${m.id}"]`),
      last: {
        open: -1,
        total: -1,
        sx: 0,
        sy: 0,
        zs: m.layers.map(() => NaN),
        cols: [],
      },
    });
  }
  const renderDetails = createIdleDetails(root);
  const traceOn = new Map<DestinationId, SVGPathElement | null>();
  for (const m of SCENE.modules) {
    if (m.trace) traceOn.set(m.id, q(`[data-trace-on="${m.id}"]`));
  }
  const px = spring();
  const py = spring();
  // idle motion: off until the entrance has landed, then eased in
  const amb: AmbientFrame = createAmbientFrame();
  const ambW = spring();
  let ambientOn = false;
  let pointerIn = false;
  let lastAmbientRender = 0;
  let active: DestinationId | null = null;
  let focused: DestinationId | null = null;
  let hovered: DestinationId | null = null;
  const signals = createSignals(root);
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const later = (fn: () => void, ms: number) => {
    const t = setTimeout(() => {
      timers.delete(t);
      fn();
    }, ms);
    timers.add(t);
    return t;
  };

  // ── loop ────────────────────────────────────────────────────────────────
  let raf = 0;
  let lastT = 0;
  let visible = true;
  let pageVisible = document.visibilityState === "visible";
  const running = () => visible && pageVisible;

  function wake() {
    if (raf || !running()) return;
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function frame(now: number) {
    raf = 0;
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    let moving = false;
    let springs = false;

    const { k: fk, c: fc } = MOTION.follow;
    const { k: ck, c: cc } = MOTION.calm;
    const { k: sk, c: sc } = MOTION.state;
    // two sub-steps keep the stiffer spring stable on slow frames
    for (let i = 0; i < 2; i++) {
      const h = dt / 2;
      if (stepSpring(px, fk, fc, h)) springs = true;
      if (stepSpring(py, fk, fc, h)) springs = true;
      if (stepSpring(ambW, ck, cc, h)) springs = true;
      for (const m of mods.values()) {
        if (stepSpring(m.act, sk, sc, h)) springs = true;
        if (stepSpring(m.prox, fk, fc, h)) springs = true;
        if (stepSpring(m.press, sk, sc, h)) springs = true;
        if (stepSpring(m.calm, ck, cc, h)) springs = true;
      }
    }
    moving = springs;
    const idle = ambW.x > 0.001;

    // When only the idle drift is moving (at most ~4px a second), ~20 renders a
    // second step it by under 0.2px — invisible — at a third of the work.
    // Anything the user caused renders every frame.
    if (
      idle &&
      !springs &&
      !signals.active() &&
      now - lastAmbientRender < MOTION.idleFrameMs
    ) {
      raf = requestAnimationFrame(frame);
      return;
    }
    if (idle) {
      ambientAt(now / 1000, amb);
      lastAmbientRender = now;
    }

    // parallax: screen units per world unit of height (tops lean away from the pointer),
    // plus the idle sway, which gives way while the pointer is over the board
    const w = ambW.x;
    const ppx = px.x + (idle ? amb.px * w : 0);
    const ppy = py.x + (idle ? amb.py * w : 0);
    const sx = (-ppx * MOTION.parallax) / Z_FULL;
    const sy = (-ppy * MOTION.parallax * 0.5) / Z_FULL;
    for (const m of mods.values()) render(m, sx, sy, idle ? w * m.calm.x : 0);
    renderDetails(amb, idle ? w : 0);
    if (idle || ambW.t > 0) moving = true;

    if (signals.active()) {
      moving = true;
      signals.step(now);
    }
    if (moving) raf = requestAnimationFrame(frame);
  }

  const near = (a: number, b: number) => Math.abs(a - b) < 0.004;

  /** Writes one structure's pose. `idleW` scales its idle drift (0 = none). */
  function render(m: ModuleRuntime, sx: number, sy: number, idleW: number) {
    const open = m.act.x;
    const total = open * m.lift + m.prox.x + m.press.x;
    const drift = amb.layers[m.id];
    let layersChanged = false;
    for (let i = 0; i < m.layers.length; i++) {
      m.zs[i] = open * m.layers[i].open + drift[i] * idleW;
      if (!near(m.zs[i], m.last.zs[i])) layersChanged = true;
    }
    const isInsights = m.id === "insights";
    let colsChanged = false;
    if (isInsights) {
      for (let i = 0; i < amb.columns.length; i++) {
        if (!near(amb.columns[i] * idleW, m.last.cols[i] ?? NaN))
          colsChanged = true;
      }
    }
    const L = m.last;
    if (
      !layersChanged &&
      !colsChanged &&
      near(L.open, open) &&
      near(L.total, total) &&
      near(L.sx, sx) &&
      near(L.sy, sy)
    )
      return;

    if (m.move && !near(L.total, total))
      m.move.setAttribute(
        "transform",
        `translate(0 ${liftToScreen(total).toFixed(2)})`,
      );
    for (let i = 0; i < m.layers.length; i++) {
      const l = m.layers[i];
      const dx = sx * l.z;
      const dy = sy * l.z + liftToScreen(m.zs[i]);
      l.el.setAttribute(
        "transform",
        `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`,
      );
      L.zs[i] = m.zs[i];
    }
    if (m.keyed.size) {
      const cols = isInsights ? amb.columns.map((c) => c * idleW) : undefined;
      const paths = dynamicPaths(m.id, {
        open,
        lift: total,
        sx,
        sy,
        layerZ: m.zs,
        cols,
      });
      for (const key in paths) m.keyed.get(key)?.setAttribute("d", paths[key]);
      if (cols) L.cols = cols;
    }
    L.open = open;
    L.total = total;
    L.sx = sx;
    L.sy = sy;
  }

  /** Where the idle weights should head: everything breathes, except what is chosen. */
  function retargetCalm() {
    const on = ambientOn && !reduced;
    ambW.t = on ? (pointerIn ? MOTION.idleUnderPointer : 1) : 0;
    for (const m of mods.values())
      m.calm.t = m.id === active ? MOTION.idleWhenChosen : 1;
    if (reduced) {
      ambW.x = ambW.t;
      ambW.v = 0;
    }
  }

  function launch(id: DestinationId, speed: number) {
    if (reduced) return;
    signals.launch(id, speed);
    wake();
  }

  // ── idle: an occasional signal along an existing connection ──────────────
  let idleTimer: ReturnType<typeof setTimeout> | null = null;
  let lastIdle: DestinationId | null = null;
  function scheduleIdle(first = false) {
    if (idleTimer) clearTimeout(idleTimer);
    const [a, b] = MOTION.idleEvery;
    const wait = first ? ENTRANCE_MS + 200 : a + Math.random() * (b - a);
    idleTimer = setTimeout(() => {
      idleTimer = null;
      if (!running()) return; // resumes when visible again
      if (!reduced && active === null) {
        const pool = TRACED.filter((d) => d !== lastIdle);
        const id = pool[Math.floor(Math.random() * pool.length)];
        lastIdle = id;
        launch(id, MOTION.signalSpeed);
      }
      scheduleIdle();
    }, wait);
  }

  // ── state ───────────────────────────────────────────────────────────────
  function paint() {
    for (const m of mods.values()) {
      const on = m.id === active;
      m.group?.toggleAttribute("data-active", on);
      m.group?.toggleAttribute("data-focus", m.id === focused);
      m.label?.toggleAttribute("data-active", on);
      // under reduced motion the structure only changes colour; it does not move
      m.act.t = on && !reduced ? 1 : 0;
      if (reduced) {
        m.act.x = m.act.t;
        m.act.v = 0;
      }
    }
    for (const id of TRACED)
      traceOn
        .get(id)
        ?.toggleAttribute("data-active", active === id || active === "about");
  }

  function updateActive() {
    const id = focused ?? hovered;
    const changed = id !== active;
    active = id;
    paint();
    if (!changed) return;
    retargetCalm();
    if (id === "about")
      TRACED.forEach((trace) => launch(trace, MOTION.signalSpeed));
    else if (id) launch(id, MOTION.signalSpeed);
    wake();
  }

  const api: IllustrationEngine = {
    setHover(id) {
      hovered = id;
      updateActive();
    },
    setFocus(id) {
      focused = id;
      updateActive();
    },
    press(id) {
      for (const m of mods.values()) {
        m.press.t = m.id === id && !reduced ? -2.4 : 0;
      }
      wake();
    },
    fire(id) {
      if (id === "about")
        TRACED.forEach((t) => launch(t, MOTION.signalSpeedClick));
      else launch(id, MOTION.signalSpeedClick);
    },
  };

  // ── pointer: parallax and proximity (fine pointers only) ─────────────────
  let rect: DOMRect | null = null;
  const onMove = (e: PointerEvent) => {
    if (!fine || reduced || e.pointerType === "touch") return;
    rect ??= root.getBoundingClientRect();
    const x = vb.x + ((e.clientX - rect.left) / rect.width) * vb.w;
    const y = vb.y + ((e.clientY - rect.top) / rect.height) * vb.h;
    const cx = vb.x + vb.w / 2;
    const cy = vb.y + vb.h / 2;
    if (!pointerIn) {
      pointerIn = true;
      retargetCalm();
    }
    px.t = Math.max(-1, Math.min(1, (x - cx) / (vb.w / 2)));
    py.t = Math.max(-1, Math.min(1, (y - cy) / (vb.h / 2)));
    const R = MOTION.proximityRadius;
    for (const m of mods.values()) {
      const d = Math.hypot(x - m.center[0], y - m.center[1]);
      m.prox.t = MOTION.proximity * Math.exp(-(d * d) / (R * R));
    }
    wake();
  };
  const onLeave = () => {
    pointerIn = false;
    retargetCalm();
    px.t = 0;
    py.t = 0;
    for (const m of mods.values()) m.prox.t = 0;
    wake();
  };
  const invalidate = () => {
    rect = null;
  };
  root.addEventListener("pointermove", onMove, { passive: true });
  root.addEventListener("pointerleave", onLeave, { passive: true });
  root.addEventListener("pointerenter", invalidate, { passive: true });
  window.addEventListener("scroll", invalidate, { passive: true });
  window.addEventListener("resize", invalidate, { passive: true });

  // ── environment ─────────────────────────────────────────────────────────
  const onReduced = () => {
    reduced = reducedMq.matches;
    retargetCalm();
    if (reduced) {
      onLeave();
      for (const pointer of [px, py]) {
        pointer.x = 0;
        pointer.v = 0;
      }
      paint();
      for (const m of mods.values()) {
        m.press.t = 0;
        for (const s of [m.act, m.prox, m.press]) {
          s.x = s.t;
          s.v = 0;
        }
      }
      signals.clear();
    }
    wake();
  };
  const onFine = () => {
    fine = fineMq.matches;
    if (!fine) onLeave();
  };
  reducedMq.addEventListener("change", onReduced);
  fineMq.addEventListener("change", onFine);

  const io = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        wake();
        if (!idleTimer) scheduleIdle();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    },
    { threshold: 0.05 },
  );
  io.observe(root);
  const onVisibility = () => {
    pageVisible = document.visibilityState === "visible";
    if (pageVisible) {
      wake();
      if (!idleTimer) scheduleIdle();
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  // the idle state eases in as the entrance lands (or at once if there is none)
  const entranceLeft = root.dataset.enter === "run" ? ENTRANCE_MS - 500 : 0;
  later(
    () => {
      ambientOn = true;
      retargetCalm();
      wake();
    },
    Math.max(0, entranceLeft),
  );

  scheduleIdle(true);
  wake();

  return {
    api,
    destroy() {
      if (raf) cancelAnimationFrame(raf);
      if (idleTimer) clearTimeout(idleTimer);
      for (const t of timers) clearTimeout(t);
      signals.clear();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMq.removeEventListener("change", onReduced);
      fineMq.removeEventListener("change", onFine);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerenter", invalidate);
      window.removeEventListener("scroll", invalidate);
      window.removeEventListener("resize", invalidate);
    },
  };
}

/**
 * Mounts the engine on the illustration's root element and returns a stable
 * handle for the link handlers. Safe under React Strict Mode (mount → unmount
 * → mount): each mount builds and tears down its own engine.
 */
export function useIllustrationMotion(rootRef: RefObject<HTMLElement | null>) {
  const engineRef = useRef<IllustrationEngine | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const { api, destroy } = createEngine(root);
    engineRef.current = api;
    // release the CSS entrance once it has played, so hover styles take over
    let release: ReturnType<typeof setTimeout> | null = null;
    if (root.dataset.enter === "run") {
      release = setTimeout(
        () => root.setAttribute("data-enter", "done"),
        ENTRANCE_MS,
      );
      entrance.played = true;
    }
    return () => {
      if (release) clearTimeout(release);
      destroy();
      engineRef.current = null;
    };
  }, [rootRef]);

  return engineRef;
}
