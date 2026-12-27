import type { EventItem } from "@/lib/api/types";

/** Over once its last day (and closing time, if known) has gone by. */
export const isPast = (e: EventItem, now = new Date()) => {
  const close = e.endTime || (e.endDate ? "" : e.time) || "23:59";
  return new Date(`${e.endDate || e.date}T${close}:00`).getTime() < now.getTime();
};

/** "13 Aralık · 14:00", "9-10-11 Ekim · 11:00 - 21:00", "30 Ekim - 1 Kasım". */
export function eventWhen(e: EventItem) {
  const from = new Date(`${e.date}T00:00:00`);
  const to = new Date(`${e.endDate || e.date}T00:00:00`);
  const full = (d: Date) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
  const sameMonth = from.getMonth() === to.getMonth() && from.getFullYear() === to.getFullYear();
  const [a, b] = [from.getDate(), to.getDate()];
  let days = full(from);
  if (to > from) {
    if (!sameMonth) days = `${full(from)} - ${full(to)}`;
    else if (b - a > 2) days = `${a} - ${full(to)}`;
    else days = `${b - a === 2 ? `${a}-${a + 1}` : a}-${full(to)}`;
  }
  const hours = e.time && e.endTime ? `${e.time} - ${e.endTime}` : e.time;
  return hours ? `${days} · ${hours}` : days;
}

/** Upcoming first (soonest first), then past (most recent first). */
export function sortEvents(events: EventItem[], now = new Date()): EventItem[] {
  const at = (e: EventItem) => new Date(`${e.date}T${e.time || "00:00"}:00`).getTime();
  const up = events.filter((e) => !isPast(e, now)).sort((a, b) => at(a) - at(b));
  const past = events.filter((e) => isPast(e, now)).sort((a, b) => at(b) - at(a));
  return [...up, ...past];
}
