/** Brand letters (cybers + ceramic, both cases); "." and "-" cover the lightest steps no letter reaches. */
const CANDIDATES = ".-cybersamiCYBERSAM";
export const RAMP_LEVELS = 9;

/**
 * Light-to-dense ramp of brand letters, picked by measured density: every candidate is drawn to an
 * offscreen canvas and its lit pixels are counted; near-duplicates are dropped and the rest is
 * spread evenly. Index 0 is blank, 1..9 get denser.
 */
export function measureRamp(font: string, size = 24): string {
  const c = document.createElement("canvas");
  c.width = c.height = size * 2;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.font = `${size}px ${font}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const scored = [...CANDIDATES]
    .map((ch) => {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillText(ch, size, size);
      const a = ctx.getImageData(0, 0, c.width, c.height).data;
      let ink = 0;
      for (let i = 3; i < a.length; i += 4) ink += a[i];
      return { ch, ink };
    })
    .sort((a, b) => a.ink - b.ink);
  const gap = (scored[scored.length - 1].ink - scored[0].ink) / (RAMP_LEVELS * 5);
  const kept = scored.filter((s, i) => i === 0 || s.ink - scored[i - 1].ink >= gap);
  let ramp = " ";
  for (let k = 0; k < RAMP_LEVELS; k++)
    ramp += kept[Math.round((k * (kept.length - 1)) / (RAMP_LEVELS - 1))].ch;
  return ramp;
}
