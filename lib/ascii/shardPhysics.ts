/** Same feel as the hero bodies (scene.ts): pointer repulsion, damping, wall bounce, plus a spring home. */
export type ShardBody = {
  hx: number;
  hy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Half extents, used by the wall bounce. */
  hw: number;
  hh: number;
};
export type ShardPointer = { x: number; y: number; radius: number } | null;

const PUSH = 3200;
const SPRING = 5;
const DAMP = 2.4;
const BOUNCE = 0.85;

/** One step. Returns true while anything is still moving (callers stop their rAF when false). */
export function stepShards(
  bodies: ShardBody[],
  dt: number,
  w: number,
  h: number,
  pointer: ShardPointer,
): boolean {
  const damp = Math.exp(-DAMP * dt);
  let moving = false;
  for (const b of bodies) {
    if (pointer) {
      const dx = b.x - pointer.x,
        dy = b.y - pointer.y;
      const d = Math.hypot(dx, dy) || 1;
      const reach = pointer.radius + Math.max(b.hw, b.hh) * 0.5;
      if (d < reach) {
        const f = (1 - d / reach) ** 2 * PUSH;
        b.vx += (dx / d) * f * dt;
        b.vy += (dy / d) * f * dt;
      }
    }
    b.vx += (b.hx - b.x) * SPRING * dt;
    b.vy += (b.hy - b.y) * SPRING * dt;
    b.vx *= damp;
    b.vy *= damp;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.x < b.hw) [b.x, b.vx] = [b.hw, Math.abs(b.vx) * BOUNCE];
    if (b.x > w - b.hw) [b.x, b.vx] = [w - b.hw, -Math.abs(b.vx) * BOUNCE];
    if (b.y < b.hh) [b.y, b.vy] = [b.hh, Math.abs(b.vy) * BOUNCE];
    if (b.y > h - b.hh) [b.y, b.vy] = [h - b.hh, -Math.abs(b.vy) * BOUNCE];
    if (Math.hypot(b.vx, b.vy) > 0.4 || Math.hypot(b.x - b.hx, b.y - b.hy) > 0.3) moving = true;
  }
  return moving;
}
