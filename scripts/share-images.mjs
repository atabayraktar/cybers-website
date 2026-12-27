// 1200x630 pictures for links shared on WhatsApp, LinkedIn, X... (used by build-images.mjs).
// Same idea as the about section: the big logo on a flat colour, die-cut pieces lying over it.
// Whatever matters stays in the middle 630 px, because chat previews often crop to a square.
import { existsSync, readFileSync } from "node:fs";
import sharp from "sharp";

const W = 1200;
const H = 630;
const GROUNDS = ["#ff8a8a", "#fff06b", "#c9b6ff", "#a8d8ff", "#ffc59e", "#ffb3e6", "#bdf5d8"];
const LOGO = readFileSync("public/brand/cybers-logo.svg", "utf8");
/** Bump when the drawing code changes, so cached pictures are made again. */
export const SHARE_VERSION = "share3";

const hash = (s) => [...s].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);
export const groundFor = (id) => GROUNDS[hash(id) % GROUNDS.length];

const logo = (color, width) =>
  sharp(Buffer.from(LOGO.replaceAll("currentColor", color)), { density: 110 })
    .resize({ width })
    .png()
    .toBuffer();

/** One piece: fitted into box x box, turned, white die-cut edge (optional), soft shadow, centred on x, y. */
async function piece({ src, x, y, box, turn = 0, edge = 0, photo = false, flat = false }) {
  const clear = { r: 0, g: 0, b: 0, alpha: 0 };
  const pad = 40;
  let img = sharp(await sharp(src).rotate().toBuffer())
    .ensureAlpha()
    .resize(box, box, { fit: "inside" });
  // photos with their background become prints with a white border
  if (photo) img = img.extend({ top: 14, bottom: 14, left: 14, right: 14, background: "#fff" });
  const turned = await sharp(await img.png().toBuffer())
    .rotate(turn, { background: clear })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: clear })
    .png()
    .toBuffer({ resolveWithObject: true });
  const { width, height } = turned.info;
  const alpha = await sharp(turned.data).extractChannel(3).toBuffer();
  const tint = async (mask, color) =>
    sharp({ create: { width, height, channels: 3, background: color } })
      .joinChannel(await mask.toColourspace("b-w").raw().toBuffer(), {
        raw: { width, height, channels: 1 },
      })
      .png()
      .toBuffer();
  const layers = [];
  const shadow = await tint(sharp(alpha).blur(9).linear(0.32, 0), "#000");
  // flat: the photo lies on its own backdrop colour, so nothing marks its edge
  if (!flat) layers.push({ input: shadow, dy: 12 });
  if (edge && !photo && !flat)
    layers.push({ input: await tint(sharp(alpha).blur(edge).linear(9, -60), "#fff"), dy: 0 });
  layers.push({ input: turned.data, dy: 0 });
  const left = Math.round(x - width / 2);
  const top = Math.round(y - height / 2);
  // sharp refuses layers that hang over the canvas, so cut them to it first
  return Promise.all(
    layers.map(async ({ input, dy }) => {
      const t = top + dy;
      const cut = {
        left: Math.max(0, -left),
        top: Math.max(0, -t),
        width: Math.min(width, W - left) - Math.max(0, -left),
        height: Math.min(height, H - t) - Math.max(0, -t),
      };
      return {
        input: await sharp(input).extract(cut).png().toBuffer(),
        left: Math.max(0, left),
        top: Math.max(0, t),
      };
    }),
  );
}

/** Small readable logo on an ink block, like the menu tiles, for pictures where pieces cover the big one. */
async function tag() {
  const mark = await logo("#fff", 230);
  const { height } = await sharp(mark).metadata();
  const input = await sharp({
    create: { width: 230 + 44, height: height + 36, channels: 3, background: "#111" },
  })
    .composite([{ input: mark, left: 22, top: 18 }])
    .png()
    .toBuffer();
  return { input, left: 44, top: H - 44 - height - 36 };
}

async function scene({ ground, ink, pieces, logoY = H / 2, tagged = true, big = true }) {
  const width = 1100;
  const mark = await logo(ink, width);
  const { height } = await sharp(mark).metadata();
  const layers = (await Promise.all(pieces.map(piece))).flat();
  return sharp({ create: { width: W, height: H, channels: 3, background: ground } })
    .composite([
      ...(big ? [{ input: mark, left: (W - width) / 2, top: Math.round(logoY - height / 2) }] : []),
      ...layers,
      ...(tagged ? [await tag()] : []),
    ])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
}

const sticker = (name, x, y, box, turn) => ({
  src: `public/stickers/${name}.webp`,
  x,
  y,
  box,
  turn,
});
const PAIRS = [
  ["heart", "handmade"],
  ["starfish", "local-shop"],
  ["leaves", "conch"],
  ["cool-cat", "palette"],
  ["shell", "wizard-cat"],
  ["snail", "tools"],
];
const corners = (id) => {
  const [a, b] = PAIRS[hash(`${id}s`) % PAIRS.length];
  return [sticker(a, 150, 110, 130, -10), sticker(b, 1050, 525, 140, 8)];
};
const cut = (p, spot) => {
  const { src, transparent } = p.images[0];
  return { src: `public${src}`, edge: 5, photo: !transparent, ...spot };
};

const dark = (hex) =>
  !!hex &&
  [0.299, 0.587, 0.114].reduce(
    (s, k, i) => s + k * parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16),
    0,
  ) < 120;

export const productShare = (p) =>
  scene({
    // a photo with its studio backdrop: that colour everywhere, so the photo has no frame
    ground: p.images[0].bg ?? groundFor(p.id),
    ink: dark(p.images[0].bg) ? "#fff" : "#111",
    // the square photo would cut the big logo in two
    big: !p.images[0].bg,
    pieces: [
      ...corners(p.id),
      p.images[0].bg
        ? { src: `public${p.images[0].src}`, x: 600, y: 315, box: 630, flat: true }
        : cut(p, {
            x: 600,
            y: 315,
            box: p.images[0].transparent ? 520 : 470,
            turn: hash(p.id) % 2 ? 5 : -5,
          }),
    ],
  });

/** Three pieces of a group in front of the logo. */
export const groupShare = (id, products) =>
  scene({
    ground: groundFor(id),
    ink: "#111",
    pieces: [
      ...corners(id),
      ...products
        .slice(0, 3)
        .map((p, i) =>
          cut(
            p,
            [
              { x: 600, y: 300, box: 370, turn: -3 },
              { x: 385, y: 340, box: 330, turn: -9 },
              { x: 835, y: 345, box: 330, turn: 8 },
            ][i],
          ),
        )
        .reverse(),
    ],
  });

const who = (name, x, y, box, turn) => ({ src: `public/about/${name}.webp`, x, y, box, turn });
export const homeShare = () =>
  scene({
    ground: "#0001fc",
    ink: "#fff",
    logoY: 175,
    tagged: false,
    pieces: [
      sticker("cool-cat", 105, 440, 130, -8),
      sticker("handmade", 1090, 430, 160, 6),
      who("ata", 385, 452, 350, -3),
      who("ekin", 815, 448, 358, 3),
      who("budu", 540, 520, 190, -4),
      who("minike", 662, 522, 190, 4),
    ],
  });

export const usable = (p) =>
  p.published && p.images[0]?.src.startsWith("/") && existsSync(`public${p.images[0].src}`);
