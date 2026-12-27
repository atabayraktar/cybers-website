import { rotation, type GLBody, type GLRenderer } from "./glRenderer";
import { MESH, meshes, type Mesh } from "./mesh";
import { createBodies, stepBodies, type Body, type Pointer } from "./scene";
import { trailRects } from "./trailRects";

export type Engine = { destroy: () => void };

const FONT = '"Geist Mono", ui-monospace, monospace';
/** Ramp, sparse -> dense, ordered by measured ink coverage in Geist Mono 600 (2..27 % of the cell) so tones step evenly. */
export const RAMP = ".-:;+rcsoaedg0&M";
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
  [MESH.slug]: 1.15,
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

/**
 * Hero ASCII scene. Every frame the bodies are rendered as real lit meshes by WebGL2 at one cell per
 * character (glRenderer.ts, donut-studio's technique), then drawn as monospace brand letters, one
 * fillText per row. Falls back to the point renderer above when WebGL2 is missing. Runs only while visible.
 */
export function createEngine(
  canvas: HTMLCanvasElement,
  opts: {
    reduced: boolean;
    seed: number;
    overlay?: HTMLCanvasElement | null;
    /** From createGLRenderer; null = no WebGL2, points are used instead. */
    gl: GLRenderer | null;
  },
): Engine {
  const ctx = canvas.getContext("2d", { alpha: true })!;
  // overlay sits above the trail photos with mix-blend-mode: difference; white glyphs there = negative
  const ov = opts.overlay?.getContext("2d", { alpha: true }) ?? null;
  let ovDirty = false;
  // a blended layer costs time on every frame even when empty, so it is only there while it shows something
  const showOverlay = (on: boolean) => void (opts.overlay!.style.display = on ? "" : "none");
  if (opts.overlay) showOverlay(false);
  const { gl } = opts;
  const M = gl ? [] : meshes();
  let w = 0,
    h = 0,
    dpr = 1,
    cw = 6,
    chh = 10,
    fontPx = 9,
    color = "",
    invert = false,
    tick = 0,
    cols = 0,
    rows = 0;
  let bodies: Body[] = [];
  let glBodies: GLBody[] = [];
  let frames: Frame[] = [];
  let grid = new Uint8Array(0);
  const lines: { x: number; s: string }[] = [];
  let pointer: Pointer = null;
  let raf = 0,
    last = 0,
    visible = false;

  const isDark = (css: string) => {
    const m = css.match(/\d+(\.\d+)?/g)?.map(Number) ?? [0, 0, 0];
    return m[0] + m[1] + m[2] < 384;
  };

  const setFont = () => {
    ctx.font = `600 ${fontPx * dpr}px ${FONT}`;
    ctx.textBaseline = "top";
    if (ov) {
      ov.font = ctx.font;
      ov.textBaseline = "top";
    }
    cw = ctx.measureText("m").width;
    chh = Math.round(fontPx * 1.08 * dpr);
  };

  const restyle = () => {
    const s = getComputedStyle(canvas).color;
    if (s === color) return;
    color = s;
    invert = isDark(s);
  };

  const resize = (force = false) => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    if (!force && r.width === w && r.height === h) return;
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
    cols = Math.floor(canvas.width / cw);
    rows = Math.floor(canvas.height / chh);
    grid = new Uint8Array(cols * rows);
    const set = w < 640 ? HERO_MOBILE : HERO;
    bodies = createBodies(opts.seed, set.length, w, h);
    const R = Math.min(w, h) * (w < 640 ? 0.19 : 0.15);
    bodies.forEach((b, i) => {
      b.model = set[i];
      b.r = R * (SIZE[b.model] ?? 1);
    });
    glBodies = bodies.map((b) => ({ mesh: b.model, x: 0, y: 0, r: b.r, rot: new Float32Array(9) }));
    frames = gl
      ? []
      : bodies.map((b) => {
          const size = b.r * 2.1 * dpr;
          return makeFrame(
            Math.max(16, Math.round(size / cw)),
            Math.max(8, Math.round(size / chh)),
          );
        });
    shadeAll();
    paint();
  };

  const angles = (b: Body, i: number) => {
    if (b.model === MESH.slug) {
      // seen from above at three-quarters so the flat body, horns and eye all read;
      // swings between profile and three-quarter, the two slugs face opposite ways
      const yaw = (i % 2 ? Math.PI + 0.55 : -0.55) + Math.sin(b.phase * 0.3) * 0.75;
      return [0.62 + Math.sin(b.phase * 0.5) * 0.08, Math.sin(b.phase * 0.8) * 0.06, yaw] as const;
    }
    // upright like a product shot, tipped toward the camera so the rim/opening shows,
    // slow spin about the vertical axis (handle, crinkles travel around) and a gentle rock
    const pitch = (PITCH[b.model] ?? 0.45) + Math.sin(b.phase * 0.3) * 0.18;
    const rock = b.roll * 0.4 + Math.sin(b.phase * 0.21) * 0.16;
    return [pitch, rock, b.yaw] as const;
  };

  const bob = (b: Body) => b.y + Math.sin(b.phase * 0.9) * b.r * 0.05;

  /** Fills `grid` with ramp index + 1 per cell (0 = empty), then rebuilds the row strings. */
  const shadeAll = () => {
    const n = RAMP.length;
    if (gl) {
      bodies.forEach((b, i) => {
        const g = glBodies[i];
        const [pitch, roll, yaw] = angles(b, i);
        rotation(g.rot, pitch, roll, yaw);
        g.x = b.x;
        g.y = bob(b);
      });
      // the grid covers cols * cw device px; bodies are placed in CSS px
      const levels = gl.render(glBodies, cols, rows, (cols * cw) / dpr, (rows * chh) / dpr);
      // level 1..n = dark..bright; light ink: bright = dense glyph, dark ink: bright = sparse
      for (let k = 0; k < grid.length; k++) {
        const l = levels[k];
        grid[k] = l ? (invert ? n - l : l - 1) + 1 : 0;
      }
    } else {
      grid.fill(0);
      bodies.forEach((b, i) => {
        const f = frames[i];
        const [a, bb, c] = angles(b, i);
        renderMesh(M[b.model % M.length], a, bb, c, f, cw / chh, invert);
        const ox = Math.round((b.x * dpr) / cw - f.cols / 2);
        const oy = Math.round((bob(b) * dpr) / chh - f.rows / 2);
        for (let y = 0; y < f.rows; y++) {
          const gy = oy + y;
          if (gy < 0 || gy >= rows) continue;
          for (let x = 0; x < f.cols; x++) {
            const gx = ox + x;
            const v = f.ch[y * f.cols + x];
            if (v && gx >= 0 && gx < cols) grid[gy * cols + gx] = v;
          }
        }
      });
    }
    lines.length = rows;
    for (let y = 0; y < rows; y++) {
      const row = y * cols;
      let a = 0,
        e = cols - 1;
      while (a < cols && !grid[row + a]) a++;
      while (e > a && !grid[row + e]) e--;
      let s = "";
      for (let x = a; x <= e; x++) {
        const v = grid[row + x];
        s += v ? RAMP[v - 1] : " ";
      }
      lines[y] = { x: a, s: a < cols ? s : "" };
    }
  };

  const drawRows = (c: CanvasRenderingContext2D) => {
    for (let y = 0; y < rows; y++) {
      const L = lines[y];
      if (L?.s) c.fillText(L.s, L.x * cw, y * chh);
    }
  };

  const paint = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = color;
    drawRows(ctx);
    if (!ov) return;
    if (!trailRects.size) {
      if (ovDirty) {
        ov.clearRect(0, 0, canvas.width, canvas.height);
        showOverlay(false);
      }
      ovDirty = false;
      return;
    }
    if (!ovDirty) showOverlay(true);
    ov.clearRect(0, 0, canvas.width, canvas.height);
    ov.save();
    ov.beginPath();
    for (const r of trailRects.values())
      ov.rect((r.x - r.s / 2) * dpr, (r.y - r.s / 2) * dpr, r.s * dpr, r.s * dpr);
    ov.clip();
    ov.fillStyle = "#fff";
    drawRows(ov);
    ov.restore();
    ovDirty = true;
  };

  /* Phones: 30 frames a second. Characters move cell by cell, so it looks the same and saves battery. */
  const minStep = matchMedia("(pointer: coarse)").matches ? 30 : 0;
  const frame = (now: number) => {
    if (now - last < minStep) {
      raf = requestAnimationFrame(frame);
      return;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    stepBodies(bodies, dt, w, h, pointer);
    if (++tick % 30 === 0) restyle();
    shadeAll();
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

  // rests as soon as only its last strip is left on screen, so the sections below get the whole phone
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting;
      run();
    },
    { rootMargin: "-12% 0px 0px" },
  );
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
  // only when the real font arrived after the first paint and changed the cell size
  document.fonts?.ready.then(() => {
    const before = cw;
    setFont();
    if (cw !== before) resize(true);
  });

  return {
    destroy() {
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      ro.disconnect();
      gl?.destroy();
      document.removeEventListener("visibilitychange", run);
      removeEventListener("scroll", invalidate);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", clear);
      removeEventListener("pointercancel", clear);
      document.documentElement.removeEventListener("mouseleave", clear);
    },
  };
}
