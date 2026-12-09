import { onColor } from "./contrast";

const BGS = [
  ["mint", "#BDF5D8"],
  ["coral", "#FF8A8A"],
  ["butter", "#FFF06B"],
  ["lilac", "#C9B6FF"],
  ["sky", "#A8D8FF"],
  ["peach", "#FFC59E"],
  ["cream", "#F2EAD3"],
  ["bubblegum", "#FFB3E6"],
  ["navy", "#14374B"],
  ["orange", "#E85300"],
  ["cornflower", "#4F6AA1"],
  ["burgundy", "#792C36"],
  ["olive", "#736D39"],
  ["dustyRose", "#AF7977"],
  ["darkTeal", "#1B3840"],
  ["mustard", "#BE6900"],
] as const;

export type Pastel = { name: string; bg: string; on: "#000" | "#fff" };

/** `on` is computed from WCAG contrast, never hand-typed. Dark entries get white text. */
export const PASTELS: readonly Pastel[] = BGS.map(([name, bg]) => ({ name, bg, on: onColor(bg) }));
export const POOL_SIZE = PASTELS.length;

export const BRAND_BLUE = "#0001FC";
export const PAGE_BG = "#FAF8F2";
export const INK = "#111";
