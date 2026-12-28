import { contrastRatio, onColor } from "./contrast";

/** Product cards only (client, 2026-12-28). */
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
export const CARD_POOL_SIZE = PASTELS.length;

/**
 * Every other random colour of the site: background, then the colour the logo and the ASCII pieces take
 * on it in the hero (client's list, 2026-12-28). Many pairs are too weak for small text, so `on`, black
 * or white, is what everything outside the hero is written in.
 */
const PAIRS = [
  ["#B4936C", "#CAFA2A"],
  ["#0565FD", "#EEC6D6"],
  ["#FF4711", "#66D6F2"],
  ["#EF69D6", "#223A22"],
  ["#ACABB4", "#EA4E1E"],
  ["#ECEDE8", "#FA1E16"],
  ["#41452F", "#FAE21E"],
  ["#C6FF1C", "#1266D2"],
  ["#61DAF8", "#564236"],
  ["#F3DABC", "#0666FA"],
  ["#389A90", "#BAC6EA"],
  ["#FD1B0E", "#FEC6C2"],
  ["#FFC5CB", "#429A8E"],
  ["#7751D9", "#F6EEB6"],
  ["#194018", "#DA7E3E"],
  ["#212121", "#B6D26E"],
  ["#FDE014", "#0A5A6E"],
  ["#B39CEF", "#F24A1E"],
  ["#593E31", "#EA6ECE"],
  ["#03557E", "#C2FE22"],
] as const;
export const SURFACES = PAIRS.map(([bg, logo]) => ({
  bg,
  logo,
  on: onColor(bg),
  /** The small corner logo: ink, but white where ink would sink into the ground. */
  corner: contrastRatio(bg, "#111") < 3 ? "#fff" : "#111",
}));
export const POOL_SIZE = SURFACES.length;

export const BRAND_BLUE = "#0001FC";
export const PAGE_BG = "#FAF8F2";
export const INK = "#111";
