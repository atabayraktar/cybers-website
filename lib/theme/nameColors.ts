/** For names on the light page: at least 4.5:1 on it, unlike the pastel pool. */
export const NAME_COLORS = [
  "#b84200",
  "#6b3fd4",
  "#0b7a4b",
  "#b8177f",
  "#1f5fbf",
  "#8a5a00",
  "#c4203a",
  "#00737d",
] as const;
export const nameColor = (i: number) => NAME_COLORS[i % NAME_COLORS.length];
/** A product keeps its colour everywhere. */
export const productColor = (id: string) =>
  nameColor([...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7));
