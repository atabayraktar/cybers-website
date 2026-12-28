// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { site } from "@/lib/content";
import type { Env } from "./env";
import * as mails from "./orderMails";
import * as orders from "./orders";
import { fakeEnv } from "./testEnv";

let env: Env;
const address = {
  fullName: "Ada Lovelace",
  email: "ada@x.com",
  phone: "5551234567",
  city: "Çanakkale",
  district: "Merkez",
  line: "Deneme Sokak No 1",
};
const add = (id: string, { stock = 1 } = {}) =>
  env.DB.prepare("INSERT INTO products VALUES (?, ?, 500, ?, 1, '2026-01-01', ?)")
    .bind(id, id, stock, JSON.stringify({ name: `Kupa ${id}`, images: [] }))
    .run();
const stock = async (id: string) =>
  (await env.DB.prepare("SELECT stock FROM products WHERE id = ?")
    .bind(id)
    .first<{ stock: number }>())!.stock;
const place = (ids: string[], more = {}, user: string | null = null) =>
  orders.placeOrder(env, user, { ids, address, visitor: `tab-${++tab}`.padEnd(24, "x"), ...more });
let tab = 0;
const later = () => vi.setSystemTime(Date.now() + orders.HOLD + 1000);

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  ({ env } = fakeEnv());
  await add("a");
  await add("b");
});
afterEach(() => void vi.useRealTimers());

describe("orders", () => {
  it("takes the price from the database and holds the piece", async () => {
    const o = await place(["a"], { price: 1, total: 1 });
    expect(o.total).toBe(500 + site.shipping.standard);
    expect(o.items).toEqual([expect.objectContaining({ name: "Kupa a", price: 500 })]);
    expect(await stock("a")).toBe(0);
  });

  it("keeps the buyer's note, trimmed and not endless", async () => {
    expect((await place(["a"], { note: "  hediye paketi olsun \n" })).note).toBe(
      "hediye paketi olsun",
    );
    expect((await place(["b"], { note: "x".repeat(900) })).note).toHaveLength(500);
  });

  it("sells a piece once when two people order at the same moment", async () => {
    const r = await Promise.allSettled([place(["a", "b"]), place(["b"]), place(["b", "a"])]);
    expect(r.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    expect(await stock("b")).toBe(0);
  });

  it("holds nothing when one of the pieces is gone or unknown", async () => {
    await add("gone", { stock: 0 });
    for (const x of ["gone", "nope"])
      await expect(place(["a", x])).rejects.toThrow("satışta değil");
    expect(await stock("a")).toBe(1);
  });

  it("gives an unpaid piece back after the hold, once", async () => {
    const o = await place(["a"]);
    later();
    await orders.releaseExpired(env);
    await orders.release(env, o.id);
    expect(await stock("a")).toBe(1);
  });

  it("does not let a visitor's own earlier try block them", async () => {
    const visitor = "the-same-browser-tab-key";
    await place(["a"], { visitor });
    await expect(place(["a"])).rejects.toThrow();
    await place(["a"], { visitor });
    expect(await stock("a")).toBe(0);
  });

  it("never releases a paid order and counts a repeated answer once", async () => {
    const o = await place(["a"]);
    const paid = { paymentId: "p1", amount: o.total };
    expect(await orders.markPaid(env, o.id, paid)).toBe("new");
    expect(await orders.markPaid(env, o.id, paid)).toBe("again");
    expect(await orders.markPaid(env, o.id, { ...paid, paymentId: "p2" })).toBe("refund");
    later();
    await orders.releaseExpired(env);
    await orders.release(env, o.id);
    expect(await stock("a")).toBe(0);
    expect((await orders.readOrder(env, o.id))!.status).toBe("received");
  });

  it("accepts a late payment only while the piece is still there", async () => {
    const one = await place(["a"]);
    later();
    await orders.releaseExpired(env);
    expect(await orders.markPaid(env, one.id, { paymentId: "p1", amount: one.total })).toBe("new");
    expect(await stock("a")).toBe(0);

    const two = await place(["b"]);
    later();
    await place(["b"]);
    const late = { paymentId: "p2", amount: two.total };
    expect(await orders.markPaid(env, two.id, late)).toBe("refund");
    expect(await orders.markPaid(env, two.id, late)).toBe("refund");
    expect(await stock("b")).toBe(0);
  });

  it("does not accept a wrong amount", async () => {
    const o = await place(["a"]);
    expect(await orders.markPaid(env, o.id, { paymentId: "p1", amount: 1 })).toBe("refund");
    expect(await stock("a")).toBe(1);
  });

  it("tells buyer and atelier once, and the buyer again when it ships", async () => {
    const fake = fakeEnv();
    env = fake.env;
    await add("a");
    const o = await place(["a"]);
    const paid = { paymentId: "p1", amount: o.total };
    await mails.settlePayment(env, o.id, paid);
    await mails.settlePayment(env, o.id, paid);
    expect(fake.mails).toHaveLength(2);
    expect(fake.mails[0]).toMatchObject({ to: "ada@x.com" });
    expect(fake.mails[0].text).toContain("Kupa a");
    const ship = { id: o.id, status: "shipped", carrier: "PTT", trackingNo: "123" };
    expect((await orders.updateOrder(env, ship))?.shipping.trackingNo).toBe("123");
    expect(await orders.updateOrder(env, ship)).toBeNull();
    const url = "https://www.hepsijet.com/gonderi-takibi/123";
    await orders.updateOrder(env, { id: o.id, carrier: "HepsiJET" });
    const sent = (await orders.readOrder(env, o.id))!;
    expect(sent.shipping.trackingUrl).toBe(url);
    await mails.mailShipped(env, sent);
    expect(fake.mails.at(-1)!.text).toContain(url);
    expect(fake.mails.at(-1)!.html).toContain(`<a href="${url}"`);
    await expect(orders.updateOrder(env, { id: o.id, status: "refund" })).rejects.toThrow();
  });

  it("shows members only their own paid orders", async () => {
    const mine = await place(["a"], {}, "u1");
    await place(["b"], {}, "u1");
    await orders.markPaid(env, mine.id, { paymentId: "p1", amount: mine.total });
    expect((await orders.ordersOf(env, "u1")).map((o) => o.id)).toEqual([mine.id]);
    expect(await orders.ordersOf(env, "u2")).toEqual([]);
  });
});
