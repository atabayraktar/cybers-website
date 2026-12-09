import type { EventItem } from "@/lib/api/types";

export const isPast = (e: EventItem, now = new Date()) =>
  new Date(`${e.date}T${e.time ?? "23:59"}:00`).getTime() < now.getTime();

/** Upcoming first (soonest first), then past (most recent first). */
export function sortEvents(events: EventItem[], now = new Date()): EventItem[] {
  const at = (e: EventItem) => new Date(`${e.date}T${e.time ?? "00:00"}:00`).getTime();
  const up = events.filter((e) => !isPast(e, now)).sort((a, b) => at(a) - at(b));
  const past = events.filter((e) => isPast(e, now)).sort((a, b) => at(b) - at(a));
  return [...up, ...past];
}
