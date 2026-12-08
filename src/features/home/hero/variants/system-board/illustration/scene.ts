/**
 * The Syntelo system board: every shape of the illustration, in its rest pose.
 *
 * A thin engineered board carries four structures, wired to one another
 * through the core:
 *
 *   core      (About)     a stepped, three-tier tower with a port on top: the
 *                         people and the engineering everything is routed from
 *   services  (Services)  an exploded stack: infrastructure, modules, interface
 *   work      (Work)      two product surfaces, floating over their footprint
 *   insights  (Insights)  a tray of data columns
 *
 * Static paths are computed once, at module load. A few paths depend on how
 * far a structure is "open" (its hover state); `dynamicPaths` recomputes those,
 * and the motion engine calls it only on frames where the value changed.
 */

import {
  type RingSample,
  type Vec2,
  type Vec3,
  bounds,
  circle,
  hull,
  inset,
  open,
  poly,
  project,
  r2,
  rbox,
  ringAt,
  route,
  seg,
  solid,
  solidPoints,
} from "./geometry";
import type { DestinationId } from "./illustration.types";

/** One static path, with the class that styles it. */
export interface Part {
  d: string;
  cls: string;
  /** When set, the engine rewrites this path's `d` from `dynamicPaths`. */
  key?: string;
}

/** A group that moves on its own spring while a structure opens. */
export interface Layer {
  parts: Part[];
  /** World units this layer rises when its structure is fully open. */
  open: number;
  /** The layer's base height: parallax moves a layer in proportion to it. */
  z: number;
}

export interface Trace {
  /** Screen polyline, from the core outwards. */
  pts: Vec2[];
  len: number[];
  /** The centre line: carries the highlight and the signals. */
  d: string;
  /** The two rails of the bus either side of it. */
  bus: string;
}

export interface SceneModule {
  id: DestinationId;
  /** Ground-level art that never lifts (drop lines). */
  ground: Part[];
  /** Art that moves with the structure, painted under its layers (alignment guides). */
  under: Part[];
  /** The dashed blueprint revealed under the structure when it lifts. */
  footprint: string;
  layers: Layer[];
  /** The rest silhouette of the whole structure: the hit area (it never moves). */
  hit: string;
  /** The same silhouette as points, for the link's clip-path. */
  hitPts: Vec2[];
  /** Rest centre on screen, for distance-based reactions. */
  center: Vec2;
  /** Where the label sits (screen): above the lifted top's back corner, or below the front. */
  label: Vec2;
  labelPlace: "above" | "below";
  /** The highest screen point of the fully lifted pose (for fitting the frame). */
  peak: Vec2;
  /** Parallax factor: taller, floating structures move more. */
  depth: number;
  /** World units the whole structure rises when chosen. */
  lift: number;
  /** The route from the core to this structure; the core has none of its own. */
  trace: Trace | null;
  /** Via pad at the end of the trace. */
  via: Vec2 | null;
  /** Stagger rank for the entrance (0 = first). */
  order: number;
}

/** What the motion engine feeds back into the geometry. */
export interface MotionState {
  /** 0 at rest, 1 when the structure is chosen. */
  open: number;
  /** World units the whole structure has risen. */
  lift: number;
  /** Parallax: screen units a point moves per world unit of its height. */
  sx: number;
  sy: number;
  /**
   * Total vertical offset of each layer (world units): the opening spread plus
   * the idle drift. When absent, layers sit at `open × layer.open`.
   */
  layerZ?: readonly number[];
  /** Idle height deltas of the Insights columns (world units). */
  cols?: readonly number[];
}
export const REST: MotionState = { open: 0, lift: 0, sx: 0, sy: 0 };

const F = (
  ring: RingSample[],
  z0: number,
  z1: number,
  bevel?: number,
): Part[] => {
  const s = solid(ring, z0, z1, bevel);
  return [
    { d: s.sil, cls: "syn-sil" },
    { d: s.top, cls: "syn-top" },
    { d: s.crease, cls: "syn-crease" },
  ];
};

/** A ring lying on a horizontal plane, drawn as a closed line. */
const ringLine = (ring: RingSample[], z: number, cls: string): Part => ({
  d: poly(ringAt(ring, z)),
  cls,
});

/** A small flat dot lying on a horizontal plane (an ellipse in projection). */
const flatDot = (
  x: number,
  y: number,
  z: number,
  r: number,
  cls: string,
): Part => ringLine(circle(x, y, r, 16), z, cls);

// ─── Board ────────────────────────────────────────────────────────────────────

const BOARD = { x0: 0, y0: 0, x1: 206, y1: 200, r: 14, t: 5 };
const boardRing = rbox(
  (BOARD.x0 + BOARD.x1) / 2,
  (BOARD.y0 + BOARD.y1) / 2,
  (BOARD.x1 - BOARD.x0) / 2,
  (BOARD.y1 - BOARD.y0) / 2,
  BOARD.r,
  8,
);

function buildBoard(): { parts: Part[]; marks: Part[]; points: Vec2[] } {
  const s = solid(boardRing, -BOARD.t, 0, 1.6);
  const parts: Part[] = [
    { d: s.sil, cls: "syn-sil syn-board" },
    { d: s.top, cls: "syn-top syn-board-top" },
    { d: s.crease, cls: "syn-crease" },
  ];

  // A fine registration grid: small crosses where grid lines would meet.
  // Split in three interleaved sets, so the idle state can let them breathe out of step.
  const marks: string[][] = [[], [], []];
  const step = 25.75;
  let n = 0;
  for (let gx = step; gx < BOARD.x1 - 4; gx += step) {
    for (let gy = step; gy < BOARD.y1 - 4; gy += step) {
      const a = project(gx - 1.6, gy, 0);
      const b = project(gx + 1.6, gy, 0);
      const c = project(gx, gy - 1.6, 0);
      const d = project(gx, gy + 1.6, 0);
      marks[(n++ * 7) % 3].push(seg(a, b) + seg(c, d));
    }
  }

  // A dimension line along the front-left edge: extension lines, a measure
  // line and end ticks. Engineering drawings measure; so does this board.
  const dy = BOARD.y1 + 11;
  const ext =
    seg(
      project(BOARD.x0 + 0.5, BOARD.y1 + 3, -BOARD.t),
      project(BOARD.x0 + 0.5, dy + 4, -BOARD.t),
    ) +
    seg(
      project(BOARD.x1 - 0.5, BOARD.y1 + 3, -BOARD.t),
      project(BOARD.x1 - 0.5, dy + 4, -BOARD.t),
    );
  const measure = seg(
    project(BOARD.x0 + 0.5, dy, -BOARD.t),
    project(BOARD.x1 - 0.5, dy, -BOARD.t),
  );
  const ticks =
    seg(
      project(BOARD.x0 - 2.5, dy + 2.5, -BOARD.t),
      project(BOARD.x0 + 3.5, dy - 2.5, -BOARD.t),
    ) +
    seg(
      project(BOARD.x1 - 3.5, dy + 2.5, -BOARD.t),
      project(BOARD.x1 + 2.5, dy - 2.5, -BOARD.t),
    );
  // A ruler along the front-right edge of the top face.
  const ruler: string[] = [];
  for (let i = 1; i < 24; i++) {
    const y = BOARD.y0 + 12 + i * 8.7;
    if (y > BOARD.y1 - 12) break;
    const len = i % 5 === 0 ? 5 : 2.6;
    ruler.push(
      seg(project(BOARD.x1 - 3, y, 0), project(BOARD.x1 - 3 - len, y, 0)),
    );
  }

  const points = solidPoints(boardRing, -BOARD.t, 0).concat([
    project(BOARD.x0, dy + 5, -BOARD.t),
    project(BOARD.x1, dy + 5, -BOARD.t),
  ]);
  return {
    parts,
    marks: [
      ...marks.map((m, i) => ({
        d: m.join(""),
        cls: `syn-mark syn-twinkle syn-twinkle-${i}`,
      })),
      { d: ext + measure + ticks, cls: "syn-dim" },
      { d: ruler.join(""), cls: "syn-dim" },
    ],
    points,
  };
}

// ─── Core (About) ─────────────────────────────────────────────────────────────

const CORE = { cx: 100, cy: 96 };
const CORE_TIERS: Array<{ h: number; z0: number; z1: number; open: number }> = [
  { h: 25, z0: 0, z1: 15, open: 0 },
  { h: 20.5, z0: 17.5, z1: 31, open: 5 },
  { h: 16, z0: 33.5, z1: 46, open: 10 },
];
const CORE_TOP = CORE_TIERS[CORE_TIERS.length - 1].z1;

function buildCore(): SceneModule {
  const layers: Layer[] = CORE_TIERS.map((t, i) => {
    const ring = rbox(CORE.cx, CORE.cy, t.h, t.h, 6 - i);
    const parts = F(ring, t.z0, t.z1);
    if (i === CORE_TIERS.length - 1) {
      // the port: a recessed round socket with the signal's source in it
      parts.push(ringLine(circle(CORE.cx, CORE.cy, 8.5, 40), t.z1, "syn-line"));
      parts.push(
        ringLine(circle(CORE.cx, CORE.cy, 5.5, 32), t.z1, "syn-line syn-faint"),
      );
      parts.push({
        ...flatDot(CORE.cx, CORE.cy, t.z1, 2.2, "syn-source"),
        key: undefined,
      });
      // the pulse: a ring that leaves the port and fades as it widens (CSS, decoration only)
      parts.push(
        ringLine(circle(CORE.cx, CORE.cy, 5.5, 40), t.z1, "syn-pulse"),
      );
    } else {
      // a band of vents along the front faces of the lower tiers
      const zm = (t.z0 + t.z1) / 2;
      const vents: string[] = [];
      for (let k = -3; k <= 3; k++) {
        const o = k * 4.2;
        vents.push(
          seg(
            project(CORE.cx + t.h, CORE.cy + o, zm - 2.2),
            project(CORE.cx + t.h, CORE.cy + o, zm + 2.2),
          ),
        );
        vents.push(
          seg(
            project(CORE.cx + o, CORE.cy + t.h, zm - 2.2),
            project(CORE.cx + o, CORE.cy + t.h, zm + 2.2),
          ),
        );
      }
      parts.push({ d: vents.join(""), cls: "syn-line syn-faint" });
    }
    return { parts, open: t.open, z: t.z0 };
  });
  const base = rbox(CORE.cx, CORE.cy, CORE_TIERS[0].h, CORE_TIERS[0].h, 6);
  const top = rbox(CORE.cx, CORE.cy, CORE_TIERS[2].h, CORE_TIERS[2].h, 4);
  const pts = ringAt(base, 0).concat(ringAt(top, CORE_TOP));
  return {
    id: "about",
    ground: [],
    under: [],
    footprint: poly(ringAt(inset(base, -4), 0)),
    layers,
    hit: poly(hull(pts)),
    hitPts: hull(pts),
    center: project(CORE.cx, CORE.cy, CORE_TOP / 2),
    label: project(CORE.cx - 16, CORE.cy - 16, CORE_TOP + 10 + 5 + 7),
    labelPlace: "above",
    peak: project(CORE.cx - 16, CORE.cy - 16, CORE_TOP + 10 + 5),
    depth: 0.7,
    lift: 5,
    trace: null,
    via: null,
    order: 0,
  };
}

// ─── Services: an exploded architecture stack ─────────────────────────────────

const SV = { cx: 42, cy: 150, h: 26 };
const SV_LAYERS = [
  { z0: 0, z1: 5, open: 0 },
  { z0: 19, z1: 22.5, open: 9 },
  { z0: 45, z1: 48, open: 20 },
];

/** A screen point displaced by a layer's parallax shift (screen units per unit of height). */
const at = (
  x: number,
  y: number,
  z: number,
  zRef: number,
  st: MotionState,
): Vec2 => {
  const p = project(x, y, z);
  return [p[0] + st.sx * zRef, p[1] + st.sy * zRef];
};

function servicesGuides(st: MotionState): string {
  // dashed alignment guides at the corners, from the base plate to the top plate
  const g = SV.h - 7;
  const [l0, l1, l2] = SV_LAYERS;
  const o1 = st.layerZ ? st.layerZ[1] - st.layerZ[0] : l1.open * st.open;
  const o2 = st.layerZ ? st.layerZ[2] - st.layerZ[0] : l2.open * st.open;
  const o0 = st.layerZ ? st.layerZ[0] : 0;
  const out: string[] = [];
  for (const [kx, ky] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const) {
    const x = SV.cx + kx * g;
    const y = SV.cy + ky * g;
    out.push(
      seg(
        at(x, y, l0.z1 + o0, l0.z0, st),
        at(x, y, l1.z0 + o0 + o1, l1.z0, st),
      ),
    );
    out.push(
      seg(
        at(x, y, l1.z1 + o0 + o1, l1.z0, st),
        at(x, y, l2.z0 + o0 + o2, l2.z0, st),
      ),
    );
  }
  return out.join("");
}

function buildServices(): SceneModule {
  const ring = rbox(SV.cx, SV.cy, SV.h, SV.h, 5);
  const [l0, l1, l2] = SV_LAYERS;

  // L0 — infrastructure: a plate carrying a 3 × 3 field of nodes
  const p0 = F(ring, l0.z0, l0.z1);
  const nodes: string[] = [];
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++)
      nodes.push(
        poly(ringAt(circle(SV.cx + i * 13, SV.cy + j * 13, 2.3, 14), l0.z1)),
      );
  p0.push({ d: nodes.join(""), cls: "syn-line" });

  // L1 — modules: four blocks of different heights on a thin plate
  const p1 = F(ring, l1.z0, l1.z1);
  const blocks: Array<[number, number, number]> = [
    [-1, -1, 9],
    [1, -1, 5],
    [-1, 1, 6],
    [1, 1, 12],
  ];
  // back to front
  blocks.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
  for (const [bx, by, bh] of blocks) {
    const br = rbox(SV.cx + bx * 11.5, SV.cy + by * 11.5, 8.5, 8.5, 2.6);
    const parts = F(br, l1.z1, l1.z1 + bh, 0.9);
    if (bh === 12) parts.forEach((p) => (p.cls += " syn-key"));
    p1.push(...parts);
  }

  // L2 — interface: a smaller, thin plate with a cut window and a rail
  const topRing = rbox(SV.cx, SV.cy, SV.h - 5, SV.h - 5, 4);
  const p2 = F(topRing, l2.z0, l2.z1);
  p2.push(ringLine(rbox(SV.cx + 3.5, SV.cy, 13, 16, 2.6), l2.z1, "syn-line"));
  p2.push({
    d: seg(
      project(SV.cx - 15, SV.cy - 14, l2.z1),
      project(SV.cx - 15, SV.cy + 14, l2.z1),
    ),
    cls: "syn-line",
  });

  const pts = solidPoints(ring, 0, l2.z1);
  return {
    id: "services",
    ground: [],
    under: [
      { d: servicesGuides(REST), cls: "syn-guide", key: "services-guides" },
    ],
    footprint: poly(ringAt(inset(ring, -4), 0)),
    layers: [
      { parts: p0, open: l0.open, z: l0.z0 },
      { parts: p1, open: l1.open, z: l1.z0 },
      { parts: p2, open: l2.open, z: l2.z0 },
    ],
    hit: poly(hull(pts.concat(ringAt(ring, l2.z1 + 6)))),
    hitPts: hull(pts.concat(ringAt(ring, l2.z1 + 6))),
    center: project(SV.cx, SV.cy, 24),
    label: project(SV.cx - SV.h + 5, SV.cy - SV.h + 5, l2.z1 + l2.open + 6 + 6),
    labelPlace: "above",
    peak: project(SV.cx - SV.h + 5, SV.cy - SV.h + 5, l2.z1 + l2.open + 6),
    depth: 0.9,
    lift: 6,
    trace: null,
    via: null,
    order: 2,
  };
}

// ─── Work: two product surfaces, floating ─────────────────────────────────────

const WK = {
  back: { cx: 160, cy: 46, hx: 33, hy: 24, z: 27 },
  front: { cx: 152, cy: 62, hx: 23, hy: 17, z: 47 },
};

function workDrops(st: MotionState): string {
  // dashed drop lines from the lower surface's outer corners to its footprint;
  // the footprint stays on the ground, so they lean when the surface moves
  const b = WK.back;
  const out: string[] = [];
  for (const [kx, ky] of [
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const) {
    const x = b.cx + kx * (b.hx - 3);
    const y = b.cy + ky * (b.hy - 3);
    out.push(
      seg(
        project(x, y, 0),
        at(x, y, b.z + st.lift + (st.layerZ ? st.layerZ[0] : 0), b.z, st),
      ),
    );
  }
  return out.join("");
}

function buildWork(): SceneModule {
  const b = WK.back;
  const f = WK.front;
  const backRing = rbox(b.cx, b.cy, b.hx, b.hy, 5);
  const frontRing = rbox(f.cx, f.cy, f.hx, f.hy, 4);

  // The lower surface: a desktop product — a top bar, a sidebar, content rows.
  const p1 = F(backRing, b.z, b.z + 2.6, 0.9);
  const z1 = b.z + 2.6;
  const x0 = b.cx - b.hx + 4;
  const x1 = b.cx + b.hx - 4;
  const y0 = b.cy - b.hy + 4;
  const y1 = b.cy + b.hy - 4;
  p1.push({
    d:
      seg(project(x0 + 7, y0, z1), project(x0 + 7, y1, z1)) + // header divider (runs along y)
      seg(project(x0 + 7, y0 + 12, z1), project(x1, y0 + 12, z1)), // sidebar divider
    cls: "syn-line",
  });
  const rows: string[] = [];
  for (let i = 0; i < 4; i++) {
    const xr = x0 + 13 + i * 9;
    if (xr > x1 - 2) break;
    rows.push(
      seg(project(xr, y0 + 17, z1), project(xr, y1 - (i % 2 ? 10 : 3), z1)),
    );
  }
  p1.push({ d: rows.join(""), cls: "syn-line syn-faint" });
  p1.push({
    d: [0, 1, 2]
      .map((k) => poly(ringAt(circle(x0 + 3.2, y0 + 3 + k * 4.2, 1, 10), z1)))
      .join(""),
    cls: "syn-line",
  });

  // The upper surface: a mobile product — a card with a media block and an action.
  const p2 = F(frontRing, f.z, f.z + 2.6, 0.9);
  const z2 = f.z + 2.6;
  p2.push(ringLine(rbox(f.cx - 6, f.cy, 10, 13, 2.5), z2, "syn-line"));
  p2.push({
    d:
      seg(project(f.cx + 8, f.cy - 12, z2), project(f.cx + 8, f.cy + 6, z2)) +
      seg(project(f.cx + 13, f.cy - 12, z2), project(f.cx + 13, f.cy + 2, z2)),
    cls: "syn-line syn-faint",
  });
  // the action: a pill that takes the accent when the work is chosen
  p2.push({
    ...ringLine(
      rbox(f.cx + 15.5, f.cy + 9, 2.4, 5.5, 2.4),
      z2,
      "syn-line syn-key-fill",
    ),
  });

  const pts = solidPoints(backRing, 0, b.z + 3).concat(
    solidPoints(frontRing, f.z, f.z + 3),
    ringAt(frontRing, f.z + 22),
  );
  return {
    id: "work",
    ground: [{ d: workDrops(REST), cls: "syn-guide", key: "work-drops" }],
    under: [],
    footprint: poly(ringAt(backRing, 0)),
    layers: [
      { parts: p1, open: 0, z: b.z },
      { parts: p2, open: 12, z: f.z },
    ],
    hit: poly(hull(pts.concat(ringAt(backRing, 0)))),
    hitPts: hull(pts.concat(ringAt(backRing, 0))),
    center: project(b.cx, b.cy, 34),
    label: project(f.cx - f.hx, f.cy - f.hy, f.z + 3 + 12 + 6 + 7),
    labelPlace: "above",
    peak: project(f.cx - f.hx, f.cy - f.hy, f.z + 3 + 12 + 6),
    depth: 1.25,
    lift: 6,
    trace: null,
    via: null,
    order: 1,
  };
}

// ─── Insights: a tray of data columns ─────────────────────────────────────────

const IN = { cx: 150, cy: 158, hx: 30, hy: 12 };
/** Column heights at rest and when opened: the data changes when you look at it. */
export const INSIGHT_COLUMNS: Array<{ i: number; rest: number; open: number }> =
  [
    { i: 0, rest: 8, open: 17 },
    { i: 1, rest: 14, open: 9 },
    { i: 2, rest: 11, open: 24 },
    { i: 3, rest: 19, open: 15 },
    { i: 4, rest: 27, open: 31 },
  ];
const IN_TRAY_TOP = 3;
const colRing = (i: number) => rbox(IN.cx - 22 + i * 11, IN.cy, 4, 4.4, 1.5);

function insightColumn(c: (typeof INSIGHT_COLUMNS)[number], h: number) {
  return solid(colRing(c.i), IN_TRAY_TOP, IN_TRAY_TOP + h, 0.8);
}

function buildInsights(): SceneModule {
  const tray = rbox(IN.cx, IN.cy, IN.hx, IN.hy, 5);
  const layer: Part[] = F(tray, 0, IN_TRAY_TOP, 1);
  // a reading baseline in front of the columns
  layer.push({
    d: seg(
      project(IN.cx - 27, IN.cy + 7.5, IN_TRAY_TOP),
      project(IN.cx + 27, IN.cy + 7.5, IN_TRAY_TOP),
    ),
    cls: "syn-line",
  });
  // columns, back to front (along +x every column is nearer than the last)
  INSIGHT_COLUMNS.forEach((c, k) => {
    const s = insightColumn(c, c.rest);
    const key = c.i === 4 ? " syn-key" : "";
    layer.push({ d: s.sil, cls: "syn-sil" + key, key: `col-${k}-sil` });
    layer.push({ d: s.top, cls: "syn-top" + key, key: `col-${k}-top` });
    layer.push({
      d: s.crease,
      cls: "syn-crease" + key,
      key: `col-${k}-crease`,
    });
  });
  const pts = solidPoints(tray, 0, IN_TRAY_TOP).concat(
    ringAt(rbox(IN.cx, IN.cy, IN.hx, 6, 3), 33),
  );
  return {
    id: "insights",
    ground: [],
    under: [],
    footprint: poly(ringAt(inset(tray, -4), 0)),
    layers: [{ parts: layer, open: 0, z: 0 }],
    hit: poly(hull(pts)),
    hitPts: hull(pts),
    center: project(IN.cx, IN.cy, 14),
    label: project(IN.cx + IN.hx - 6, IN.cy + IN.hy - 6, -7),
    labelPlace: "below",
    peak: project(IN.cx - 22, IN.cy, IN_TRAY_TOP + 31 + 5),
    depth: 0.55,
    lift: 5,
    trace: null,
    via: null,
    order: 3,
  };
}

// ─── Traces: the core routes to everything ────────────────────────────────────

const TRACE_R = 9;
const ROUTES: Record<Exclude<DestinationId, "about">, Vec3[]> = {
  // leaves the core's front-left face, turns towards the stack
  services: [
    [CORE.cx - 9, CORE.cy + CORE_TIERS[0].h + 2, 0],
    [CORE.cx - 9, SV.cy - 6, 0],
    [SV.cx + SV.h + 4, SV.cy - 6, 0],
  ],
  // leaves the core's front-right face, runs out under the floating surfaces
  work: [
    [CORE.cx + CORE_TIERS[0].h + 2, CORE.cy - 9, 0],
    [WK.back.cx - 8, CORE.cy - 9, 0],
    [WK.back.cx - 8, WK.back.cy + WK.back.hy - 7, 0],
  ],
  // leaves the core's front-right face lower down, steps to the tray
  insights: [
    [CORE.cx + CORE_TIERS[0].h + 2, CORE.cy + 12, 0],
    [IN.cx - 8, CORE.cy + 12, 0],
    [IN.cx - 8, IN.cy - IN.hy - 4, 0],
  ],
};

/** An orthogonal route offset sideways by `d` world units (mitred corners). */
function offsetRoute(pts: Vec3[], d: number): Vec3[] {
  const nrm = (a: Vec3, b: Vec3): [number, number] => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return pts.map((p, i) => {
    const n1 = i > 0 ? nrm(pts[i - 1], p) : null;
    const n2 = i < pts.length - 1 ? nrm(p, pts[i + 1]) : null;
    const nx = (n1 ? n1[0] : 0) + (n2 ? n2[0] : 0);
    const ny = (n1 ? n1[1] : 0) + (n2 ? n2[1] : 0);
    return [p[0] + nx * d, p[1] + ny * d, p[2]] as Vec3;
  });
}

function buildTrace(id: Exclude<DestinationId, "about">): {
  trace: Trace;
  via: Vec2;
  viaRing: string;
  startRing: string;
} {
  const pts = ROUTES[id];
  const r = route(pts, TRACE_R);
  const end = pts[pts.length - 1];
  const start = pts[0];
  return {
    trace: {
      pts: r.pts,
      len: r.len,
      d: open(r.pts),
      bus:
        open(route(offsetRoute(pts, 2), TRACE_R).pts) +
        open(route(offsetRoute(pts, -2), TRACE_R).pts),
    },
    via: project(end[0], end[1], 0),
    viaRing: poly(ringAt(circle(end[0], end[1], 2.4, 18), 0)),
    startRing: poly(ringAt(circle(start[0], start[1], 1.7, 14), 0)),
  };
}

// ─── Assemble ─────────────────────────────────────────────────────────────────

export interface Scene {
  viewBox: { x: number; y: number; w: number; h: number };
  board: Part[];
  marks: Part[];
  /** Back to front. */
  modules: SceneModule[];
  vias: Record<string, { ring: string; start: string }>;
}

function buildScene(): Scene {
  const board = buildBoard();
  const core = buildCore();
  const services = buildServices();
  const work = buildWork();
  const insights = buildInsights();
  const vias: Scene["vias"] = {};
  for (const m of [services, work, insights]) {
    const t = buildTrace(m.id as Exclude<DestinationId, "about">);
    m.trace = t.trace;
    m.via = t.via;
    vias[m.id] = { ring: t.viaRing, start: t.startRing };
  }
  // paint order: back to front by the depth of each structure's centre
  const depthOf: Record<DestinationId, number> = {
    work: WK.back.cx + WK.back.cy,
    about: CORE.cx + CORE.cy,
    services: SV.cx + SV.cy,
    insights: IN.cx + IN.cy,
  };
  const modules = [core, services, work, insights].sort(
    (a, b) => depthOf[a.id] - depthOf[b.id],
  );

  // the frame: everything at its most open pose, plus room for the labels
  const extra: Vec2[] = [];
  for (const m of modules) {
    // the most extreme pose, and a label's height (about 15 viewBox units) above it
    extra.push(m.peak);
    if (m.labelPlace === "above") extra.push([m.label[0], m.label[1] - 15]);
    else extra.push([m.label[0], m.label[1] + 15]);
  }
  const b = bounds(board.points.concat(extra));
  const pad = 8;
  return {
    viewBox: {
      x: r2(b.x0 - pad),
      y: r2(b.y0 - pad),
      w: r2(b.x1 - b.x0 + pad * 2),
      h: r2(b.y1 - b.y0 + pad * 2),
    },
    board: board.parts,
    marks: board.marks,
    modules,
    vias,
  };
}

export const SCENE: Scene = buildScene();

/**
 * Paths that depend on the motion state. Returns a map from part key to its
 * new `d`; the engine calls this only on frames where the state changed.
 */
export function dynamicPaths(
  id: DestinationId,
  st: MotionState,
): Record<string, string> {
  if (id === "services") return { "services-guides": servicesGuides(st) };
  if (id === "work") return { "work-drops": workDrops(st) };
  if (id === "insights") {
    const out: Record<string, string> = {};
    INSIGHT_COLUMNS.forEach((c, k) => {
      // a wave from the back corner: each column starts a little after the one behind it
      const lag = c.i * 0.1;
      const t = Math.min(1, Math.max(0, st.open * 1.42 - lag));
      const e = t * t * (3 - 2 * t);
      const idle = st.cols ? st.cols[k] : 0;
      const s = insightColumn(
        c,
        Math.max(2, c.rest + (c.open - c.rest) * e + idle),
      );
      out[`col-${k}-sil`] = s.sil;
      out[`col-${k}-top`] = s.top;
      out[`col-${k}-crease`] = s.crease;
    });
    return out;
  }
  return {};
}
