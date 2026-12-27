// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readContent } from "./files";
import { findProblem } from "./validate";

describe("content files", () => {
  it("are valid as they are in the repo", async () => {
    expect(findProblem(await readContent())).toBeNull();
  });
  it("catches a duplicate slug, a photo-less product and a dateless event", async () => {
    const d = await readContent();
    const [a, b] = d.products;
    expect(findProblem({ ...d, products: [a, { ...b, slug: a.slug }] })).toMatch(/bağlantı adı/);
    expect(findProblem({ ...d, products: [{ ...a, published: true, images: [] }] })).toMatch(
      /fotoğraf/,
    );
    expect(findProblem({ ...d, events: [{ ...d.events[0], date: "" }] })).toMatch(/tarih/);
    expect(findProblem({ ...d, events: [{ ...d.events[0], images: ["/a.webp"] }] })).toMatch(
      /fotoğraf/,
    );
  });
});
