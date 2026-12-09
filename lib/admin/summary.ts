import type { Order } from "@/lib/api/types";

export type MonthSummary = { label: string; count: number; revenue: number; average: number };

/** Orders placed in the same calendar month as `now` (local time). */
export function monthSummary(orders: Order[], now = new Date()): MonthSummary {
  const mine = orders.filter((o) => {
    const d = new Date(o.createdAt);
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
  });
  const revenue = mine.reduce((a, o) => a + o.total, 0);
  return {
    label: now.toLocaleDateString("tr-TR", { month: "long", year: "numeric" }),
    count: mine.length,
    revenue,
    average: mine.length ? Math.round(revenue / mine.length) : 0,
  };
}
