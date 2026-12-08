import type { AmbientFrame } from "./ambient";

/**
 * The idle state's decoration: registration marks, the data stream and the
 * port's pulse, all scaled by the idle weight `w` (0 = at rest).
 */
export function createIdleDetails(root: HTMLElement) {
  const marks = [0, 1, 2].map((i) =>
    root.querySelector<SVGPathElement>(`.syn-twinkle-${i}`),
  );
  const flows = Array.from(root.querySelectorAll<SVGPathElement>(".syn-flow"));
  const pulse = root.querySelector<SVGPathElement>(".syn-pulse");
  const source = root.querySelector<SVGPathElement>(".syn-source");
  // the ring scales about its own centre: measured once, at rest
  let pulseC: [number, number] | null = null;
  try {
    const bb = pulse?.getBBox();
    if (bb) pulseC = [bb.x + bb.width / 2, bb.y + bb.height / 2];
  } catch {
    pulseC = null;
  }
  let lastDetailW = -1;
  return (amb: AmbientFrame, w: number) => {
    if (w < 0.001 && lastDetailW < 0.001) return;
    lastDetailW = w;
    for (let i = 0; i < 3; i++)
      marks[i]?.setAttribute(
        "opacity",
        (1 - 0.65 * amb.marks[i] * w).toFixed(3),
      );
    const off = (-amb.flow * 0.05).toFixed(4);
    const op = (0.55 * w).toFixed(3);
    for (const f of flows) {
      f.style.strokeDashoffset = off;
      f.style.opacity = op;
    }
    if (pulse && pulseC) {
      const [cx, cy] = pulseC;
      const k = amb.pulse.scale.toFixed(3);
      pulse.setAttribute(
        "transform",
        `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`,
      );
      pulse.style.opacity = (amb.pulse.ring * w).toFixed(3);
    }
    source?.setAttribute(
      "opacity",
      (1 - (1 - amb.pulse.source) * w).toFixed(3),
    );
  };
}
