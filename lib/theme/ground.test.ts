import { expect, it } from "vitest";
import { cardColors, titleColor } from "./ground";

const product = (bg?: string) => ({
  id: "s1",
  images: [{ src: "/a.webp", alt: "", transparent: false, bg }],
});

it("gives the title the photo's colour, and ink when the backdrop is white", () => {
  expect(titleColor(product("#14374b"))).toBe("#14374b");
  expect(titleColor(product("#ffffff"))).toBe("#111");
});
it("keeps a card on its photo's colour, with readable text", () => {
  expect(cardColors(product("#14374b"))).toMatchObject({
    "--rest": "#14374b",
    "--hover": "#14374b",
    "--on": "#fff",
  });
  expect(cardColors(product())).toMatchObject({ "--rest": expect.stringContaining("var(--p-") });
});
