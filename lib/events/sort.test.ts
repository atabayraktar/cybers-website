import { describe, expect, it } from "vitest";
import type { EventItem } from "@/lib/api/types";
import { eventWhen, isPast, sortEvents } from "./sort";

const ev = (id: string, date: string): EventItem => ({
  id,
  title: id,
  date,
  location: "",
  description: "",
  images: [],
  instagramUrl: "",
});
const now = new Date("2027-01-01T12:00:00");

describe("sortEvents", () => {
  it("puts upcoming first by date, past after, newest past first", () => {
    const r = sortEvents(
      [
        ev("old", "2026-10-01"),
        ev("b", "2027-03-01"),
        ev("a", "2027-02-01"),
        ev("older", "2026-05-01"),
      ],
      now,
    );
    expect(r.map((e) => e.id)).toEqual(["a", "b", "old", "older"]);
  });
  it("handles empty and detects past", () => {
    expect(sortEvents([], now)).toEqual([]);
    expect(isPast(ev("x", "2026-01-01"), now)).toBe(true);
    expect(isPast({ ...ev("x", "2026-01-01"), time: "" }, now)).toBe(true);
  });
  it("keeps a multi-day event open until its last day is over", () => {
    const e = { ...ev("x", "2026-12-30"), endDate: "2027-01-01", time: "10:00" };
    expect(isPast(e, now)).toBe(false);
    expect(isPast({ ...e, endTime: "11:00" }, now)).toBe(true);
  });
  it("writes the days and hours", () => {
    const w = (v: Partial<EventItem>) => eventWhen({ ...ev("x", "2026-10-09"), ...v });
    expect(w({ endDate: "", time: "14:00" })).toBe("9 Ekim · 14:00");
    expect(w({ endDate: "2026-10-10" })).toBe("9-10 Ekim");
    expect(w({ endDate: "2026-10-11", time: "11:00", endTime: "21:00" })).toBe(
      "9-10-11 Ekim · 11:00 - 21:00",
    );
    expect(w({ endDate: "2026-10-20" })).toBe("9 - 20 Ekim");
    expect(w({ date: "2026-10-30", endDate: "2026-11-01" })).toBe("30 Ekim - 1 Kasım");
  });
});
