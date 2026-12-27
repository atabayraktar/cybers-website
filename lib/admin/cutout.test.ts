// @vitest-environment node
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { cutPixels, type CutOptions } from "./cutout";

async function cutout(input: Buffer, o?: CutOptions) {
  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const box = cutPixels(
    new Uint8ClampedArray(data.buffer, data.byteOffset, data.length),
    info.width,
    info.height,
    o,
  )!;
  const image = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } })
    .extract({ left: box.x, top: box.y, width: box.w, height: box.h })
    .png()
    .toBuffer();
  return { image };
}

const photo = (svg: string) =>
  sharp(
    Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300">${svg}</svg>`),
  )
    .png()
    .toBuffer();
const alphaAt = async (img: Buffer, fx: number, fy: number) => {
  const { data, info } = await sharp(img).raw().toBuffer({ resolveWithObject: true });
  const x = Math.floor(info.width * fx);
  const y = Math.floor(info.height * fy);
  return data[(y * info.width + x) * 4 + 3];
};

describe("cutout", () => {
  it("clears the backdrop, its shadow and a ring's hole, and trims", async () => {
    const { image } = await cutout(
      await photo(
        `<rect width="300" height="300" fill="#3c78b4"/><ellipse cx="160" cy="210" rx="80" ry="20" fill="#2a547e"/><circle cx="150" cy="140" r="50" fill="none" stroke="#e02020" stroke-width="24"/>`,
      ),
    );
    const { width, height } = await sharp(image).metadata();
    expect(width).toBeLessThan(135);
    expect(height).toBeLessThan(135);
    expect(await alphaAt(image, 0.5, 0.5)).toBe(0);
    expect(await alphaAt(image, 0.5, 0.06)).toBe(255);
  });
  it("keeps backdrop-coloured paint on a solid cup", async () => {
    const cup = await photo(
      `<rect width="300" height="300" fill="#3c78b4"/><rect x="80" y="80" width="140" height="140" fill="#fff"/><circle cx="150" cy="150" r="30" fill="#3c78b4"/>`,
    );
    expect(await alphaAt((await cutout(cup)).image, 0.5, 0.5)).toBe(0);
    expect(await alphaAt((await cutout(cup, { solid: true })).image, 0.5, 0.5)).toBe(255);
  });
});
