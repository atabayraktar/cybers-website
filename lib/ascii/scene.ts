import { mulberry32 } from "@/lib/theme/seed";
import { MODELS } from "./models";

export type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  model: number;
  yaw: number;
  spin: number;
  roll: number;
  cx: number;
  cy: number; // drift velocity the body relaxes toward
  phase: number;
};
export type Pointer = { x: number; y: number; radius: number } | null;

/** Scene order of models: signature cup twice, then each other form once. 7 distinct models. */
const ORDER = [0, 1, 3, 2, 0, 4, 5, 6];

/** Seeded jittered-grid placement: same seed, same layout. */
export function createBodies(seed: number, count: number, w: number, h: number): Body[] {
  const rand = mulberry32(seed ^ 0x9e3779b9);
  const cols = Math.ceil(Math.sqrt((count * w) / h));
  const rows = Math.ceil(count / cols);
  const cells = Array.from({ length: cols * rows }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const base = Math.min(w, h) * 0.14;
  return cells.slice(0, count).map((c, n) => {
    const model = ORDER[n % ORDER.length];
    const r = base * (0.95 + rand() * 0.1) * (MODELS[model].bound / 1.25);
    const angle = rand() * Math.PI * 2;
    const speed = 10 + rand() * 14;
    return {
      x: ((c % cols) + 0.25 + rand() * 0.5) * (w / cols),
      y: (Math.floor(c / cols) + 0.25 + rand() * 0.5) * (h / rows),
      vx: 0,
      vy: 0,
      r,
      model,
      yaw: rand() * Math.PI * 2,
      spin: (rand() > 0.5 ? 1 : -1) * (0.25 + rand() * 0.3),
      roll: (rand() - 0.5) * 0.5,
      cx: Math.cos(angle) * speed,
      cy: Math.sin(angle) * speed,
      phase: rand() * Math.PI * 2,
    };
  });
}

/** One physics step: drift, pointer repulsion, damping, wall bounce, soft body separation. */
export function stepBodies(bodies: Body[], dt: number, w: number, h: number, pointer: Pointer) {
  const relax = 1 - Math.exp(-1.4 * dt);
  for (const b of bodies) {
    if (pointer) {
      const dx = b.x - pointer.x,
        dy = b.y - pointer.y;
      const d = Math.hypot(dx, dy) || 1;
      const reach = pointer.radius + b.r * 0.5;
      if (d < reach) {
        const f = (1 - d / reach) ** 2 * 3200;
        b.vx += (dx / d) * f * dt;
        b.vy += (dy / d) * f * dt;
      }
    }
    b.vx += (b.cx - b.vx) * relax;
    b.vy += (b.cy - b.vy) * relax;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.yaw += b.spin * dt;
    b.phase += dt;
    if (b.x < b.r) [b.x, b.vx, b.cx] = [b.r, Math.abs(b.vx) * 0.85, Math.abs(b.cx)];
    if (b.x > w - b.r) [b.x, b.vx, b.cx] = [w - b.r, -Math.abs(b.vx) * 0.85, -Math.abs(b.cx)];
    if (b.y < b.r) [b.y, b.vy, b.cy] = [b.r, Math.abs(b.vy) * 0.85, Math.abs(b.cy)];
    if (b.y > h - b.r) [b.y, b.vy, b.cy] = [h - b.r, -Math.abs(b.vy) * 0.85, -Math.abs(b.cy)];
  }
  for (let i = 0; i < bodies.length; i++)
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i],
        c = bodies[j];
      const dx = c.x - a.x,
        dy = c.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      const min = (a.r + c.r) * 0.8;
      if (d < min) {
        const push = ((min - d) / d) * 0.5;
        a.x -= dx * push;
        a.y -= dy * push;
        c.x += dx * push;
        c.y += dy * push;
      }
    }
}
