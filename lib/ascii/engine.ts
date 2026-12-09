import { MESH, meshes, type Mesh } from "./mesh";
import { trailRects } from "./trailRects";
import { createBodies, stepBodies, type Body, type Pointer } from "./scene";

export type Engine = { destroy: () => void };

const FONT = '"Geist Mono", ui-monospace, monospace';
/** Brand-letter ramp, sparse -> dense (like donut-studio's "-_itsudno0"). Every surface cell gets a glyph. */
export const RAMP = "-:ircsyteabm";
/** Light from upper left, slightly toward the viewer (camera looks down -z). */
const LIGHT = (() => {
  const v = [-0.5, 0.62, 0.6];
  const l = Math.hypot(v[0], v[1], v[2]);
  return [v[0] / l, v[1] / l, v[2] / l];
})();

/**
 * Hero objects (MESH indices): handled cup, bowl, plate, second handled cup, vase, crumpled cup,
 * ashtray, jug and two small slugs.
 */
const HERO = [
  MESH.mug,
  MESH.bowl,
  MESH.plate,
  MESH.tallMug,
  MESH.vase,
  MESH.wrinkledCup,
  MESH.ashtray,
  MESH.jug,
  MESH.slug,
  MESH.slug,
];
const HERO_MOBILE = [MESH.mug, MESH.bowl, MESH.wrinkledCup, MESH.vase, MESH.jug, MESH.slug];
const SIZE: Record<number, number> = {
  [MESH.slug]: 0.72,
  [MESH.plate]: 1.05,
  [MESH.ashtray]: 0.85,
  [MESH.wrinkledCup]: 0.9,
};
/** Resting camera pitch per model: plates, ashtrays and bowls tip further so their face reads. */
const PITCH: Record<number, number> = { [MESH.plate]: 0.8, [MESH.ashtray]: 0.75, [MESH.bowl]: 0.5 };

export type Frame = { cols: number; rows: number; z: Float32Array; ch: Uint8Array };

export function makeFrame(cols: number, rows: number): Frame {
  return { cols, rows, z: new Float32Array(cols * rows), ch: new Uint8Array(cols * rows) };
}

/**
 * donut.c-style render: rotate every surface sample, perspective-project into the cell grid,
 * keep the nearest sample per cell (z-buffer) and shade it with lambert + a glaze highlight.
 * `aspect` = cell width / cell height. `invert` flips the ramp for dark ink on light grounds.
 * ch[i] = 0 means empty, otherwise ramp index + 1.
 */
export function renderMesh(
  m: Mesh,
  a: number,
  b: number,
  c: number,
  f: Frame,
  aspect: number,
  invert: boolean,
) {
  const { cols, rows, z, ch } = f;
  z.fill(0);
  ch.fill(0);
  // rotation: X by a, then Y by c, then Z by b
  // negative pitch tips the top toward the camera so openings are visible
  const ca = Math.cos(-a),
    sa = Math.sin(-a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    cc = Math.cos(c),
    sc = Math.sin(c);
  const r00 = cc * cb + sc * sa * sb,
    r01 = -cc * sb + sc * sa * cb,
    r02 = sc * ca;
  const r10 = ca * sb,
    r11 = ca * cb,
    r12 = -sa;
  const r20 = -sc * cb + cc * sa * sb,
    r21 = sc * sb + cc * sa * cb,
    r22 = cc * ca;
  const K2 = 4.2;
  const K1 = (cols * 0.5 * K2 * 0.92) / 1.05;
  const hx = cols / 2,
    hy = rows / 2;
  const n = RAMP.length;
  const P = m.p,
    N = m.n;
  for (let i = 0, k = 0; i < m.count; i++, k += 3) {
    const x = P[k],
      y = P[k + 1],
      zz = P[k + 2];
    // model -> view (rows of R applied to column vector)
    const vx = r00 * x + r10 * y + r20 * zz;
    const vy = r01 * x + r11 * y + r21 * zz;
    const vz = r02 * x + r12 * y + r22 * zz;
    const ooz = 1 / (K2 - vz); // nearer = larger
    const sx = (hx + K1 * ooz * vx) | 0;
    const sy = (hy - K1 * ooz * vy * aspect) | 0;
    if (sx < 0 || sy < 0 || sx >= cols || sy >= rows) continue;
    const idx = sy * cols + sx;
    if (ooz <= z[idx]) continue;
    const nx = r00 * N[k] + r10 * N[k + 1] + r20 * N[k + 2];
    const ny = r01 * N[k] + r11 * N[k + 1] + r21 * N[k + 2];
    const nz = r02 * N[k] + r12 * N[k + 1] + r22 * N[k + 2];
    // facing away from the camera: still visible through an opening only if nearest; shade as dark
    const d = nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2];
    // Blinn highlight with view dir (0,0,1)
    const hxl = LIGHT[0],
      hyl = LIGHT[1],
      hzl = LIGHT[2] + 1;
    const hl = Math.hypot(hxl, hyl, hzl);
    const sp = Math.max(0, (nx * hxl + ny * hyl + nz * hzl) / hl);
    const spec = sp ** 48; // tight glint; broad specular lit whole flat faces
    // depth cue: nearer samples brighter, so flat faces and cavities still carry a gradient
    const depth = 0.55 + 0.45 * ((vz + 1) * 0.5);
    // soft wrap on the dark side keeps a terminator gradient instead of a hard cut-off
    const wrap = (d + 0.25) / 1.25;
    let lum = (0.02 + 0.98 * (wrap > 0 ? wrap * wrap : 0)) * depth * m.ao[i] + 0.35 * spec;
    if (lum > 1) lum = 1;
    let level = (lum * (n - 1) + 0.5) | 0;
    if (invert) level = n - 1 - level;
    z[idx] = ooz;
    ch[idx] = level + 1;
  }
}

/** Canvas 2D ASCII scene: small monospace brand letters, one fillText per row. Runs only while visible. */
export function createEngine(
  canvas: HTMLCanvasElement,
  opts: { reduced: boolean; seed: number; overlay?: HTMLCanvasElement | null },
): Engine {
  const ctx = canvas.getContext("2d", { alpha: true })!;
  // overlay sits above the trail photos with mix-blend-mode: difference; white glyphs there = negative
  const ov = opts.overlay?.getContext("2d", { alpha: true }) ?? null;
  let ovDirty = false;
  const M = meshes();
  let w = 0,
    h = 0,
    dpr = 1,
    cw = 6,
    chh = 10,
    fontPx = 9,
    color = "",
    invert = false,
    tick = 0;
  let bodies: Body[] = [];
  let frames: Frame[] = [];
  let lines: string[][] = [];
  let pointer: Pointer = null;
  let raf = 0,
    last = 0,
    visible = false;

  const isDark = (css: string) => {
    const m = css.match(/\d+(\.\d+)?/g)?.map(Number) ?? [0, 0, 0];
    return m[0] + m[1] + m[2] < 384;
  };

  const setFont = () => {
    ctx.font = `${fontPx * dpr}px ${FONT}`;
    ctx.textBaseline = "top";
    if (ov) {
      ov.font = ctx.font;
      ov.textBaseline = "top";
    }
    cw = ctx.measureText("m").width;
    chh = Math.round(fontPx * 1.18 * dpr);
  };

  const restyle = () => {
    const s = getComputedStyle(canvas).color;
    if (s === color) return;
    color = s;
    invert = isDark(s);
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width;
    h = r.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    if (opts.overlay) {
      opts.overlay.width = canvas.width;
      opts.overlay.height = canvas.height;
    }
    fontPx = w < 640 ? 7 : w < 1200 ? 8 : 9;
    setFont();
    color = "";
    restyle();
    const set = w < 640 ? HERO_MOBILE : HERO;
    bodies = createBodies(opts.seed, set.length, w, h);
    // fixed composition, larger objects (more cells = readable forms); slugs small but in profile
    const R = Math.min(w, h) * (w < 640 ? 0.19 : 0.15);
    bodies.forEach((b, i) => {
      b.model = set[i];
      b.r = R * (SIZE[b.model] ?? 1);
    });
    frames = bodies.map((b) => {
      const size = b.r * 2.1 * dpr;
      return makeFrame(Math.max(16, Math.round(size / cw)), Math.max(8, Math.round(size / chh)));
    });
    lines = frames.map((f) => Array.from({ length: f.rows }, () => ""));
    for (let i = 0; i < bodies.length; i++) shade(i);
    paint();
  };

  const angles = (b: Body, i: number) => {
    if (b.model === MESH.slug) {
      // always near profile so body, stalks and spikes read; the two slugs face opposite ways
      const yaw = Math.sin(b.phase * 0.35) * 0.45 + (i % 2 ? Math.PI : 0);
      return [0.12 + Math.sin(b.phase * 0.5) * 0.05, Math.sin(b.phase * 0.8) * 0.06, yaw] as const;
    }
    // upright like a product shot, tipped toward the camera so the rim/opening shows (9-31 deg),
    // slow spin about the vertical axis (handle, crinkles and spikes travel around) and a gentle rock
    const pitch = (PITCH[b.model] ?? 0.35) + Math.sin(b.phase * 0.3) * 0.18;
    const rock = b.roll * 0.4 + Math.sin(b.phase * 0.21) * 0.16;
    return [pitch, rock, b.yaw] as const;
  };

  const shade = (i: number) => {
    const b = bodies[i];
    const f = frames[i];
    const [a, bb, c] = angles(b, i);
    renderMesh(M[b.model % M.length], a, bb, c, f, cw / chh, invert);
    const L = lines[i];
    for (let y = 0; y < f.rows; y++) {
      let s = "";
      let end = -1;
      for (let x = 0; x < f.cols; x++) if (f.ch[y * f.cols + x]) end = x;
      for (let x = 0; x <= end; x++) {
        const v = f.ch[y * f.cols + x];
        s += v ? RAMP[v - 1] : " ";
      }
      L[y] = s;
    }
  };

  const paint = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = color;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const f = frames[i];
      const ox = Math.round(b.x * dpr - (f.cols * cw) / 2);
      const oy = Math.round((b.y + Math.sin(b.phase * 0.9) * b.r * 0.05) * dpr - (f.rows * chh) / 2);
      const L = lines[i];
      for (let y = 0; y < f.rows; y++) if (L[y]) ctx.fillText(L[y], ox, oy + y * chh);
    }
    if (!ov) return;
    if (!trailRects.size) {
      if (ovDirty) ov.clearRect(0, 0, canvas.width, canvas.height);
      ovDirty = false;
      return;
    }
    ov.clearRect(0, 0, canvas.width, canvas.height);
    ov.save();
    ov.beginPath();
    for (const r of trailRects.values())
      ov.rect((r.x - r.s / 2) * dpr, (r.y - r.s / 2) * dpr, r.s * dpr, r.s * dpr);
    ov.clip();
    ov.fillStyle = "#fff";
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      const f = frames[i];
      const ox = Math.round(b.x * dpr - (f.cols * cw) / 2);
      const oy = Math.round((b.y + Math.sin(b.phase * 0.9) * b.r * 0.05) * dpr - (f.rows * chh) / 2);
      const L = lines[i];
      for (let y = 0; y < f.rows; y++) if (L[y]) ov.fillText(L[y], ox, oy + y * chh);
    }
    ov.restore();
    ovDirty = true;
  };

  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepBodies(bodies, dt, w, h, pointer);
    if (++tick % 30 === 0) restyle();
    // reshade half of the bodies per frame (each body updates at 30 fps), repaint all at 60
    for (let i = tick & 1; i < bodies.length; i += 2) shade(i);
    paint();
    raf = requestAnimationFrame(frame);
  };
  const run = () => {
    const should = visible && !document.hidden && !opts.reduced;
    if (should && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    } else if (!should && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };

  let rect: DOMRect | null = null;
  const toLocal = (e: PointerEvent) => {
    rect ??= canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      inside: e.clientY >= rect.top && e.clientY <= rect.bottom,
    };
  };
  const invalidate = () => (rect = null);
  const move = (e: PointerEvent) => {
    if (!raf) return;
    if (e.pointerType === "touch" && e.buttons === 0) return;
    const p = toLocal(e);
    pointer = p.inside ? { x: p.x, y: p.y, radius: e.pointerType === "touch" ? 130 : 190 } : null;
  };
  const clear = () => (pointer = null);

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    run();
  });
  const ro = new ResizeObserver(() => {
    invalidate();
    resize();
  });
  io.observe(canvas);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", run);
  addEventListener("scroll", invalidate, { passive: true });
  if (!opts.reduced) {
    addEventListener("pointermove", move, { passive: true });
    addEventListener("pointerup", clear, { passive: true });
    addEventListener("pointercancel", clear, { passive: true });
    document.documentElement.addEventListener("mouseleave", clear);
  }
  resize();
  document.fonts?.ready.then(() => {
    setFont();
    resize();
  });

  return {
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", run);
      removeEventListener("scroll", invalidate);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", clear);
      removeEventListener("pointercancel", clear);
      document.documentElement.removeEventListener("mouseleave", clear);
    },
  };
}
