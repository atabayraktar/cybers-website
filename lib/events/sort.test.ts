import { describe, expect, it } from "vitest";
import type { EventItem } from "@/lib/api/types";
import { isPast, sortEvents } from "./sort";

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
});
