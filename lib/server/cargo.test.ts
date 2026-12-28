// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import * as cargo from "./cargo";
import type { Env } from "./env";
import { allOrders, markPaid, placeOrder, readOrder } from "./orders";
import { fakeEnv } from "./testEnv";

let env: Env;
let mails: { to: string; subject: string; text: string; html: string }[];
let id: string;
let calls: { method: string; path: string; key?: string; body?: Record<string, never> }[];
/** What Basit Kargo answers, by "METHOD /path". */
let answers: Record<string, () => Response>;
const parcel = { width: 20, depth: 20, height: 20, weight: 1 };
const shipment =
  (status: string, code: string | null = null) =>
  () =>
    Response.json({
      id: "888-6AR-OUP",
      barcode: "1234567890",
      status,
      shipmentInfo: { handler: { name: "HepsiJET", code: "HEPSIJET" }, handlerShipmentCode: code },
    });
const book = () => cargo.createCargo(env, { id, parcel, carrier: "HEPSIJET" });

beforeEach(async () => {
  const fake = fakeEnv();
  ({ mails } = fake);
  env = Object.assign(fake.env, { BASITKARGO_TOKEN: "test" });
  calls = [];
  answers = {
    "POST /v2/order/barcode": shipment("READY_TO_SHIP"),
    "DELETE /order/barcode/1234567890": () => new Response(null),
    "DELETE /order/888-6AR-OUP": () => new Response(null),
  };
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const path = url.replace("https://basitkargo.com/api", "");
    const h = init.headers as Record<string, string>;
    calls.push({
      method: init.method!,
      path,
      key: h["Idempotency-Key"],
      body: init.body ? JSON.parse(init.body as string) : undefined,
    });
    return (answers[`${init.method} ${path}`] ?? (() => new Response("yok", { status: 404 })))();
  });
  await env.DB.prepare("INSERT INTO products VALUES ('a', 'a', 500, 1, 1, '2026-01-01', ?)")
    .bind(JSON.stringify({ name: "Kupa a", images: [] }))
    .run();
  const address = {
    fullName: "Ada Lovelace",
    email: "ada@x.com",
    phone: "0555 123 45 67",
    city: "İstanbul",
    district: "Kadıköy",
    line: "Deneme Sokak No 1",
  };
  const o = await placeOrder(env, null, { ids: ["a"], address, visitor: "x".repeat(24) });
  await markPaid(env, o.id, { paymentId: "p1", amount: o.total });
  id = o.id;
});
afterEach(() => void vi.unstubAllGlobals());

it("lists the carriers that can take it, cheapest first", async () => {
  const q = (handlerCode: string, total: number, available = true) => ({
    handlerCode,
    handler: handlerCode,
    available,
    price: available ? { total } : null,
  });
  answers["POST /v2/quotes"] = () =>
    Response.json({ quotes: [q("SURAT", 126.64), q("PTT", 0, false), q("HEPSIJET", 107.91)] });
  const l = await cargo.cargoQuotes(env, { id, parcel });
  expect(l.map((x) => x.code)).toEqual(["HEPSIJET", "SURAT"]);
  await expect(cargo.cargoQuotes(env, { id, parcel: { ...parcel, width: 0 } })).rejects.toThrow();
});

it("books a parcel once and keeps its code", async () => {
  await book();
  expect(calls[0].body).toMatchObject({
    handlerCode: "HEPSIJET",
    brandId: expect.stringMatching(/^\w{32}$/),
    client: { phone: "5551234567", city: "İstanbul", town: "Kadıköy" },
    orderPaymentStatus: "PAID",
  });
  const o = (await readOrder(env, id))!;
  expect(o.status).toBe("preparing");
  expect(o.shipping).toMatchObject({ carrier: "HepsiJET", trackingNo: "1234567890" });
  await expect(book()).rejects.toThrow("zaten var");
  expect(calls).toHaveLength(1);
});

it("repeats a failed try with the same key, and uses a new one after a cancel", async () => {
  answers["POST /v2/order/barcode"] = () => new Response("Yetersiz bakiye", { status: 400 });
  await expect(book()).rejects.toThrow("Yetersiz bakiye");
  expect((await readOrder(env, id))!.cargo).toBeUndefined();
  answers["POST /v2/order/barcode"] = shipment("READY_TO_SHIP");
  await book();
  await cargo.cancelCargo(env, { id });
  expect((await readOrder(env, id))!.cargo).toBeUndefined();
  await book();
  const keys = calls.filter((c) => c.key).map((c) => c.key);
  expect(keys[0]).toBe(keys[1]);
  expect(keys[2]).not.toBe(keys[0]);
});

it("keeps the shipment when the carrier refuses to cancel", async () => {
  await book();
  answers["DELETE /order/barcode/1234567890"] = () =>
    new Response("Teslim alındı", { status: 400 });
  await expect(cargo.cancelCargo(env, { id })).rejects.toThrow("Teslim alındı");
  expect((await readOrder(env, id))!.cargo).toBeDefined();
});

it("follows the parcel: one mail when it leaves, then delivered, then no more questions", async () => {
  await book();
  answers["GET /v2/order/888-6AR-OUP"] = shipment("SHIPPED", "HJ42");
  await cargo.followCargo(env);
  await cargo.followCargo(env);
  expect(mails.map((m) => m.to)).toEqual(["ada@x.com"]);
  expect(mails[0].text).toContain("HJ42");
  answers["GET /v2/order/888-6AR-OUP"] = shipment("DELIVERED", "HJ42");
  await cargo.followCargo(env);
  expect((await allOrders(env))[0].status).toBe("delivered");
  expect(await cargo.followCargo(env)).toBe(0);
});

it("writes to the atelier once when a parcel comes back", async () => {
  await book();
  answers["GET /v2/order/888-6AR-OUP"] = shipment("RETURNING");
  await cargo.followCargo(env);
  await cargo.followCargo(env);
  expect(mails.map((m) => m.subject)).toEqual([expect.stringContaining("Paket geri dönüyor")]);
});

it("gets one return code for a delivered parcel and mails it", async () => {
  await book();
  await expect(cargo.createReturn(env, { id })).rejects.toThrow("teslim edilen");
  answers["GET /v2/order/888-6AR-OUP"] = shipment("DELIVERED", "HJ42");
  await cargo.followCargo(env);
  answers["POST /returns"] = () =>
    Response.json({ returnShipment: null, codeRefusal: "Yetersiz bakiye" });
  await expect(cargo.createReturn(env, { id })).rejects.toThrow("Yetersiz bakiye");
  answers["POST /returns"] = () =>
    Response.json({ returnShipment: { barcode: "734002", handlerName: "Sürat Kargo" } });
  await cargo.createReturn(env, { id });
  expect((await readOrder(env, id))!.cargo!.returnCode).toBe("734002");
  expect(mails.at(-1)).toMatchObject({ to: "ada@x.com" });
  expect(mails.at(-1)!.text).toContain("734002");
  await expect(cargo.createReturn(env, { id })).rejects.toThrow("zaten var");
});

it("stops a wrong town before the payment, but not when Basit Kargo is down", async () => {
  const a = { city: "istanbul", district: "kadikoy", line: "Deneme Sokak No 1" };
  expect(await cargo.checkPlace(env, a)).toEqual(a);
  answers["POST /address/validate"] = () =>
    Response.json({ valid: true, city: "İstanbul", town: "Kadıköy" });
  expect(await cargo.checkPlace(env, a)).toMatchObject({ city: "İstanbul", district: "Kadıköy" });
  answers["POST /address/validate"] = () =>
    Response.json({ valid: false, message: "İlçe bilgisi yanlış veya eksik" });
  await expect(cargo.checkPlace(env, a)).rejects.toThrow("İlçe bilgisi");
});
