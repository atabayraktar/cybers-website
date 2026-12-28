import type { Order, OrderStatus, Product, SavedCard } from "@/lib/api/types";
import { cartTotal, subtotal } from "@/lib/cart/calc";
import {
  emptyAddress,
  NOTE_MAX,
  validateAddress,
  type AddressInput,
} from "@/lib/checkout/validate";
import { trackingUrl } from "@/lib/shipping";
import { readSite } from "./content";
import { Problem } from "./account";
import { newId } from "./crypto";
import type { Env } from "./env";

type Db = Pick<Env, "DB">;
type Card = Pick<SavedCard, "brand" | "last4">;
/** How long a piece stays reserved while its buyer pays. */
export const HOLD = 30 * 60_000;
const MAX_ITEMS = 50;

type Row = {
  seq: number;
  id: string;
  status: OrderStatus | "pending" | "expired" | "refund";
  address: string;
  note: string;
  shipping_price: number;
  total: number;
  carrier: string;
  tracking_no: string;
  cargo_id: string;
  cargo_barcode: string;
  cargo_state: string;
  return_code: string;
  card: string | null;
  history: string;
  created_at: number;
};
type ItemRow = { order_id: string; product_id: string; name: string; price: number; image: string };

const HELD = "SELECT product_id FROM order_items WHERE order_id = ?1";
const is = (status: string) =>
  `EXISTS (SELECT 1 FROM orders WHERE id = ?1 AND status = '${status}')`;

/** Gives the pieces of an unpaid order back. Does nothing when it is paid or was released before. */
export const release = (env: Db, id: string) =>
  env.DB.batch([
    env.DB.prepare(
      `UPDATE products SET stock = stock + 1 WHERE id IN (${HELD}) AND ${is("pending")}`,
    ).bind(id),
    env.DB.prepare(
      "UPDATE orders SET status = 'expired' WHERE id = ?1 AND status = 'pending'",
    ).bind(id),
  ]);

export async function releaseExpired(env: Db) {
  const { results } = await env.DB.prepare(
    "SELECT id FROM orders WHERE status = 'pending' AND hold_until < ? LIMIT 50",
  )
    .bind(Date.now())
    .all<{ id: string }>();
  for (const { id } of results) await release(env, id);
}

function addressOf(v: unknown): AddressInput {
  const from = (v ?? {}) as Record<string, unknown>;
  const a = { ...emptyAddress };
  for (const k of Object.keys(a) as (keyof AddressInput)[])
    a[k] = typeof from[k] === "string" ? from[k].trim().slice(0, 400) : "";
  const bad = Object.values(validateAddress(a))[0];
  if (bad) throw new Problem(bad);
  return a;
}

/**
 * Holds the pieces and writes the order, waiting for payment. Prices come from the database, never from
 * the browser. `visitor` is a random key of the browser tab: its earlier unpaid try must not block it.
 */
export async function placeOrder(env: Db, userId: string | null, b: Record<string, unknown>) {
  const address = addressOf(b.address);
  const note = typeof b.note === "string" ? b.note.trim().slice(0, NOTE_MAX) : "";
  const ids = Array.isArray(b.ids) ? [...new Set(b.ids)] : [];
  if (!ids.length || ids.length > MAX_ITEMS || ids.some((x) => typeof x !== "string"))
    throw new Problem("Sepet okunamadı.");
  const visitor = typeof b.visitor === "string" ? b.visitor : "";
  if (visitor.length < 20 || visitor.length > 100) throw new Problem("Sepet okunamadı.");
  const mine = await env.DB.prepare(
    "SELECT id FROM orders WHERE visitor = ? AND status = 'pending'",
  )
    .bind(visitor)
    .all<{ id: string }>();
  for (const o of mine.results) await release(env, o.id);
  await releaseExpired(env);

  const { results } = await env.DB.prepare(
    `SELECT id, price, data FROM products WHERE stock > 0
     AND id IN (${ids.map(() => "?").join()})`,
  )
    .bind(...ids)
    .all<{ id: string; price: number; data: string }>();
  const sold = new Problem("Sepetteki bir ürün artık satışta değil.", 409);
  if (results.length !== ids.length) throw sold;

  const { fee, total } = cartTotal(
    results.map((p) => p.price),
    await readSite(env),
  );
  const id = newId();
  const now = Date.now();
  try {
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO orders (id, user_id, visitor, status, email, address, note, shipping_price, total, created_at, hold_until)
         VALUES (?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?)`,
      ).bind(
        id,
        userId,
        visitor,
        address.email,
        JSON.stringify(address),
        note,
        fee,
        total,
        now,
        now + HOLD,
      ),
      ...results.flatMap((p) => {
        const d = JSON.parse(p.data) as Product;
        return [
          env.DB.prepare("INSERT INTO order_items VALUES (?, ?, ?, ?, ?)").bind(
            id,
            p.id,
            d.name,
            p.price,
            d.images[0]?.src ?? "/placeholders/product.svg",
          ),
          env.DB.prepare("UPDATE products SET stock = stock - 1 WHERE id = ?").bind(p.id),
        ];
      }),
    ]);
  } catch (e) {
    // someone else took a piece between the look and the hold
    if (/CHECK/i.test(String(e))) throw sold;
    throw e;
  }
  return (await readOrder(env, id))!;
}

export type Paid = { paymentId: string; amount: number; card?: Card };
/**
 * Call only with an answer that came from iyzico itself. Safe to call again for the same payment.
 * "refund": the hold had run out and the piece is gone, or the amount is wrong; the money must go back.
 */
export async function markPaid(env: Db, id: string, p: Paid) {
  const read = () =>
    env.DB.prepare("SELECT status, total, payment_id FROM orders WHERE id = ?")
      .bind(id)
      .first<{ status: Row["status"]; total: number; payment_id: string | null }>();
  const o = await read();
  if (!o) throw new Problem("Sipariş bulunamadı.", 404);
  if (o.payment_id === p.paymentId) return o.status === "refund" ? "refund" : "again";
  if (o.payment_id) return "refund"; // a second, different payment for the same order

  const at = new Date().toISOString();
  const settle = (to: "received" | "refund", from: string) =>
    env.DB.prepare(
      `UPDATE orders SET status = ?2, payment_id = ?3, card = ?4, history = ?5
       WHERE id = ?1 AND payment_id IS NULL AND status IN (${from})`,
    ).bind(
      id,
      to,
      p.paymentId,
      p.card ? JSON.stringify(p.card) : null,
      JSON.stringify([{ status: to, at }]),
    );
  if (Math.abs(p.amount - o.total) < 0.01) {
    if ((await settle("received", "'pending'").run()).meta.changes) return "new";
    try {
      const [, done] = await env.DB.batch([
        env.DB.prepare(
          `UPDATE products SET stock = stock - 1 WHERE id IN (${HELD}) AND ${is("expired")}`,
        ).bind(id),
        settle("received", "'expired'"),
      ]);
      if (done.meta.changes) return "new";
    } catch (e) {
      if (!/CHECK/i.test(String(e))) throw e;
    }
  } else await release(env, id);
  if ((await settle("refund", "'pending', 'expired'").run()).meta.changes) return "refund";
  // the same answer was handled by a parallel request
  const now = await read();
  return now?.payment_id === p.paymentId && now.status !== "refund" ? "again" : "refund";
}

/* ---- reading ---- */

const toOrder = (o: Row, all: ItemRow[]): Order => {
  const items = all.filter((i) => i.order_id === o.id);
  return {
    id: o.id,
    number: `CY-${String(o.seq).padStart(4, "0")}`,
    createdAt: new Date(o.created_at).toISOString(),
    items: items.map((i) => ({
      productId: i.product_id,
      name: i.name,
      price: i.price,
      image: i.image,
    })),
    shipping: {
      method: "standard",
      price: o.shipping_price,
      carrier: o.carrier || undefined,
      trackingNo: o.tracking_no || undefined,
      trackingUrl: trackingUrl(o.carrier, o.tracking_no),
    },
    address: { ...(JSON.parse(o.address) as AddressInput), id: "order" },
    note: o.note || undefined,
    cargo: o.cargo_id
      ? {
          id: o.cargo_id,
          barcode: o.cargo_barcode,
          state: o.cargo_state,
          returnCode: o.return_code || undefined,
        }
      : undefined,
    card: o.card ? (JSON.parse(o.card) as Card) : undefined,
    // what was charged stays true when the owner changes the discount later
    discount: subtotal(items.map((i) => i.price)) + o.shipping_price - o.total,
    total: o.total,
    status: o.status as OrderStatus,
    statusHistory: JSON.parse(o.history) as Order["statusHistory"],
  };
};

const PAID = "status IN ('received', 'preparing', 'shipped', 'delivered')";
async function list(env: Db, where: string, ...args: unknown[]) {
  const pick = `FROM orders WHERE ${where} ORDER BY created_at DESC LIMIT 500`;
  const [orders, items] = await Promise.all([
    env.DB.prepare(`SELECT * ${pick}`)
      .bind(...args)
      .all<Row>(),
    env.DB.prepare(`SELECT * FROM order_items WHERE order_id IN (SELECT id ${pick})`)
      .bind(...args)
      .all<ItemRow>(),
  ]);
  return orders.results.map((o) => toOrder(o, items.results));
}

export const readOrder = async (env: Db, id: string) =>
  (await list(env, "id = ?", id)).at(0) ?? null;
/** A member's own paid orders, newest first. */
export const ordersOf = (env: Db, userId: string) => list(env, `user_id = ? AND ${PAID}`, userId);
/** For the owner: every paid order and those that need a refund. */
export const allOrders = (env: Db) => list(env, `${PAID} OR status = 'refund'`);

/* ---- the owner's changes ---- */

const STATUSES: OrderStatus[] = ["received", "preparing", "shipped", "delivered"];

/** Answers with the order when it has just been handed to the carrier, so its buyer can be told. */
export async function updateOrder(env: Db, b: Record<string, unknown>) {
  const old = typeof b.id === "string" ? await readOrder(env, b.id) : null;
  if (!old || !STATUSES.includes(old.status)) throw new Problem("Sipariş bulunamadı.", 404);
  const status = (b.status ?? old.status) as OrderStatus;
  if (!STATUSES.includes(status)) throw new Problem("Sipariş durumu geçersiz.");
  const text = (v: unknown, was = "") => (typeof v === "string" ? v.trim().slice(0, 100) : was);
  const history =
    status === old.status
      ? old.statusHistory
      : [...old.statusHistory, { status, at: new Date().toISOString() }];
  await env.DB.prepare(
    "UPDATE orders SET status = ?, carrier = ?, tracking_no = ?, history = ? WHERE id = ?",
  )
    .bind(
      status,
      text(b.carrier, old.shipping.carrier),
      text(b.trackingNo, old.shipping.trackingNo),
      JSON.stringify(history),
      old.id,
    )
    .run();
  const sent = status === "shipped" && !old.statusHistory.some((h) => h.status === "shipped");
  return sent ? await readOrder(env, old.id) : null;
}
