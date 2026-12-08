import { MOTION } from "./illustration.config";
import type { DestinationId } from "./illustration.types";
import { SCENE } from "./scene";

interface Signal {
  id: DestinationId;
  el: SVGPathElement;
  via: SVGPathElement | null;
  start: number;
  /** Fraction of the trace per second. */
  rate: number;
  pinged: boolean;
}

/** The pulses that travel from the core along a connection. */
export function createSignals(root: HTMLElement) {
  const signals: Signal[] = [];
  const pings = new Set<ReturnType<typeof setTimeout>>();

  function ping(via: SVGPathElement | null) {
    if (!via) return;
    via.setAttribute("data-ping", "");
    const timer = setTimeout(() => {
      pings.delete(timer);
      via.removeAttribute("data-ping");
    }, 90);
    pings.add(timer);
  }

  return {
    active: () => signals.length > 0,
    launch(id: DestinationId, speed: number) {
      const trace = SCENE.modules.find((m) => m.id === id)?.trace;
      const el = root.querySelector<SVGPathElement>(`[data-signal="${id}"]`);
      const len = trace?.len[trace.len.length - 1];
      if (!el || !len) return;
      for (let i = signals.length - 1; i >= 0; i--)
        if (signals[i].id === id) signals.splice(i, 1);
      signals.push({
        id,
        el,
        via: root.querySelector<SVGPathElement>(`[data-via="${id}"]`),
        start: performance.now(),
        rate: speed / len,
        pinged: false,
      });
    },
    step(now: number) {
      const L = MOTION.signalLength;
      for (let i = signals.length - 1; i >= 0; i--) {
        const s = signals[i];
        const p = ((now - s.start) / 1000) * s.rate;
        // ease the head out as it arrives, so the signal settles into the via
        const e = p >= 1 ? 1 : 1 - Math.pow(1 - p, 2.2);
        const head = e * (1 + L);
        s.el.style.strokeDasharray = `${L} 2`;
        s.el.style.strokeDashoffset = String(L - head);
        s.el.style.opacity = "1";
        if (!s.pinged && head >= 1) {
          s.pinged = true;
          ping(s.via);
        }
        if (p >= 1) {
          s.el.style.opacity = "0";
          signals.splice(i, 1);
        }
      }
    },
    clear() {
      for (const s of signals) s.el.style.opacity = "0";
      signals.length = 0;
      for (const timer of pings) clearTimeout(timer);
      pings.clear();
      for (const via of root.querySelectorAll("[data-ping]"))
        via.removeAttribute("data-ping");
    },
  };
}
