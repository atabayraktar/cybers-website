import { describe, expect, it } from "vitest";
import type { Order } from "@/lib/api/types";
import { monthSummary } from "./summary";

const o = (createdAt: string, total: number) => ({ createdAt, total }) as Order;

describe("monthSummary", () => {
  it("sums only the current month", () => {
    const s = monthSummary(
      [o("2026-12-02T10:00:00", 300), o("2026-12-20T10:00:00", 500), o("2026-11-30T10:00:00", 900)],
      new Date(2026, 11, 9),
    );
    expect(s).toMatchObject({ count: 2, revenue: 800, average: 400 });
  });
  it("is zero for an empty month", () => {
    expect(monthSummary([], new Date(2026, 11, 9)).average).toBe(0);
  });
});
