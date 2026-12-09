import { describe, expect, it } from "vitest";
import { SCRAMBLE_CHARS, buildPlan, frameAt, scrambleDuration } from "./scramble";

const text = "şığİçöü hello";

describe("scramble", () => {
  it("duration stays within 350-800 ms", () => {
    for (const len of [0, 3, 10, 40, 400]) {
      const d = scrambleDuration(len);
      expect(d).toBeGreaterThanOrEqual(350);
      expect(d).toBeLessThanOrEqual(800);
    }
  });
  it("each char swaps 2-6 times and resolves left to right", () => {
    const plan = buildPlan(text, 600);
    plan.forEach((p) => {
      expect(p.swaps).toBeGreaterThanOrEqual(2);
      expect(p.swaps).toBeLessThanOrEqual(6);
    });
    for (let i = 1; i < plan.length; i++)
      expect(plan[i].resolveAt).toBeGreaterThanOrEqual(plan[i - 1].resolveAt);
  });
  it("keeps length and spaces, ends on the real text with Turkish glyphs intact", () => {
    const plan = buildPlan(text, 600);
    const start = frameAt(text, plan, 0);
    expect([...start].length).toBe([...text].length);
    expect(start[7]).toBe(" ");
    expect([...start.replace(" ", "")].every((c) => SCRAMBLE_CHARS.includes(c))).toBe(true);
    expect(frameAt(text, plan, 600)).toBe(text);
  });
  it("is deterministic", () => {
    const plan = buildPlan(text, 500);
    expect(frameAt(text, plan, 123)).toBe(frameAt(text, plan, 123));
  });
});
