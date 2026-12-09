/**
 * Visible hero trail tiles, shared between MouseTrail (writer) and the ASCII engine (reader), so the
 * engine can draw the glyphs that fall on a photo as a negative. Hero-local CSS px, centre + side.
 */
export type TrailRect = { x: number; y: number; s: number };
export const trailRects = new Map<number, TrailRect>();
