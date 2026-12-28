import type { CargoQuote, Order, OrderStatus, Parcel } from "@/lib/api/types";
import { Problem, type Services } from "./account";
import { readSite } from "./content";
import type { Env } from "./env";
import { sendMail } from "./mail";
import { mailReturn, mailShipped } from "./orderMails";
import { readOrder, updateOrder } from "./orders";

/** Basit Kargo, the broker all carriers are booked through. Docs: https://basitkargo.com/api */
const API = "https://basitkargo.com/api";
/** "Cybers Studio" under Markalarım there: the name buyers see. Without it the account's default is used. */
const BRAND_ID = "2c9fa1dda2ab487801a2bdd7afca7ead";
type Cargo = Services & Pick<Env, "BASITKARGO_TOKEN">;

export const cargoEnabled = (env: Pick<Env, "BASITKARGO_TOKEN">) => !!env.BASITKARGO_TOKEN;

async function call(
  env: Cargo,
  method: string,
  path: string,
  { body, key, wait = 20_000 }: { body?: unknown; key?: string; wait?: number } = {},
) {
  if (!env.BASITKARGO_TOKEN) throw new Problem("Basit Kargo anahtarı henüz girilmemiş.", 503);
  let r: Response;
  try {
    r = await fetch(API + path, {
      method,
      headers: {
        Authorization: `Bearer ${env.BASITKARGO_TOKEN}`,
        "Content-Type": "application/json",
        ...(key && { "Idempotency-Key": key }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(wait),
    });
  } catch {
    throw new Problem("Basit Kargo yanıt vermedi. Biraz sonra tekrar dene.", 502);
  }
  if (r.ok) return r;
  if (r.status === 401 || r.status === 403)
    throw new Problem("Basit Kargo anahtarı kabul etmedi.", 502);
  // the reason comes as plain text or as JSON
  const text = await r.text();
  let reason = text;
  try {
    const j = JSON.parse(text);
    reason = j.message ?? j.error ?? "";
  } catch {}
  reason = typeof reason === "string" && !reason.trimStart().startsWith("<") ? reason.trim() : "";
  throw new Problem(`Basit Kargo: ${reason.slice(0, 300) || `hata ${r.status}`}`, 502);
}

function parcelOf(v: unknown): Parcel {
  const p = (v ?? {}) as Record<string, unknown>;
  const n = (k: string, max: number) => {
    const x = Number(p[k]);
    if (!(x > 0 && x <= max)) throw new Problem("Kutu ölçüsü ya da ağırlığı geçersiz.");
    return x;
  };
  return {
    width: n("width", 200),
    depth: n("depth", 200),
    height: n("height", 200),
    weight: n("weight", 100),
  };
}

async function open(env: Cargo, id: unknown) {
  const o = typeof id === "string" ? await readOrder(env, id) : null;
  if (!o || !["received", "preparing", "shipped", "delivered"].includes(o.status))
    throw new Problem("Sipariş bulunamadı.", 404);
  return o;
}
async function unsent(env: Cargo, id: unknown) {
  const o = await open(env, id);
  if (o.cargo) throw new Problem("Bu siparişin kargo kodu zaten var.", 409);
  if (o.status === "shipped" || o.status === "delivered")
    throw new Problem("Bu sipariş zaten kargoya verilmiş.", 409);
  return o;
}

/** What each carrier takes for this parcel to this address, cheapest first. */
export async function cargoQuotes(env: Cargo, b: Record<string, unknown>): Promise<CargoQuote[]> {
  const o = await unsent(env, b.id);
  const r = await call(env, "POST", "/v2/quotes", {
    body: {
      recipient: { city: o.address.city, town: o.address.district },
      packages: [parcelOf(b.parcel)],
    },
  });
  const { quotes } = (await r.json()) as {
    quotes: {
      handlerCode: string;
      handler: string;
      available: boolean;
      price: { total: number } | null;
      estimatedDeliveryDays?: number;
    }[];
  };
  return quotes
    .filter((q) => q.available && q.price)
    .map((q) => ({
      code: q.handlerCode,
      name: q.handler,
      price: q.price!.total,
      days: q.estimatedDeliveryDays ?? undefined,
    }))
    .sort((x, y) => x.price - y.price);
}

type Shipment = {
  id: string;
  barcode: string | null;
  status: string;
  shipmentInfo?: {
    handler?: { name: string; code: string } | null;
    handlerShipmentCode?: string | null;
  } | null;
};

/**
 * Books the shipment; its price leaves the balance at Basit Kargo. The key makes a second click, or a try
 * after a lost answer, give the same shipment back instead of paying for another.
 */
export async function createCargo(env: Cargo, b: Record<string, unknown>) {
  const o = await unsent(env, b.id);
  const parcel = parcelOf(b.parcel);
  if (typeof b.carrier !== "string" || !/^[A-Z_]{2,30}$/.test(b.carrier))
    throw new Problem("Kargo firması seç.");
  const row = await env.DB.prepare("SELECT cargo_try FROM orders WHERE id = ?")
    .bind(o.id)
    .first<{ cargo_try: number }>();
  const a = o.address;
  const r = await call(env, "POST", "/v2/order/barcode", {
    key: `${o.id}-${row!.cargo_try}`,
    wait: 90_000,
    body: {
      handlerCode: b.carrier,
      type: "OUTGOING",
      brandId: BRAND_ID,
      content: {
        name: o.items
          .map((i) => i.name)
          .join(", ")
          .slice(0, 200),
        code: o.number,
        items: o.items.map((i) => ({ name: i.name, code: i.productId, quantity: "1" })),
        packages: [parcel],
      },
      client: {
        name: a.fullName,
        phone: a.phone.replace(/\D/g, "").slice(-10),
        city: a.city,
        town: a.district,
        address: a.line,
      },
      orderTotal: o.total,
      orderPaymentType: "CREDIT_CARD",
      orderPaymentStatus: "PAID",
    },
  });
  const s = (await r.json()) as Shipment;
  await env.DB.prepare(
    "UPDATE orders SET cargo_id = ?, cargo_barcode = ?, cargo_state = ? WHERE id = ?",
  )
    .bind(s.id, s.barcode ?? "", s.status, o.id)
    .run();
  await updateOrder(env, {
    id: o.id,
    status: "preparing",
    carrier: s.shipmentInfo?.handler?.name ?? b.carrier,
    trackingNo: s.shipmentInfo?.handlerShipmentCode ?? s.barcode ?? "",
  });
}

/** Only before the carrier has the parcel; the price goes back to the balance. */
export async function cancelCargo(env: Cargo, b: Record<string, unknown>) {
  const o = await open(env, b.id);
  if (!o.cargo) throw new Problem("Bu siparişin kargo kodu yok.", 409);
  await call(env, "DELETE", `/order/barcode/${encodeURIComponent(o.cargo.barcode)}`, {
    wait: 90_000,
  });
  await env.DB.prepare(
    `UPDATE orders SET cargo_id = '', cargo_barcode = '', cargo_state = '', carrier = '',
     tracking_no = '', cargo_try = cargo_try + 1 WHERE id = ?`,
  )
    .bind(o.id)
    .run();
  // what is left there is an empty draft; if it stays, it harms nothing
  await call(env, "DELETE", `/order/${encodeURIComponent(o.cargo.id)}`).catch(() => null);
}

/** The label as a PDF, 100 mm wide. */
export async function cargoLabel(env: Cargo, id: unknown) {
  const o = await open(env, id);
  if (!o.cargo) throw new Problem("Bu siparişin kargo kodu yok.", 409);
  const r = await call(env, "GET", `/label/pdf/${encodeURIComponent(o.cargo.id)}`);
  return { name: `${o.number}.pdf`, body: await r.arrayBuffer() };
}

/** What is left at Basit Kargo, TL. Also shows that the key works. */
export const cargoBalance = async (env: Cargo) =>
  Number(await (await call(env, "GET", "/firm/balance")).json());

/** The carrier named in the legal texts; HepsiJET does not bring parcels back. */
const RETURNS = "SURAT";

/** A code for a parcel that comes back, paid from the balance; the buyer gets it by mail. */
export async function createReturn(env: Cargo, b: Record<string, unknown>) {
  const o = await open(env, b.id);
  if (!o.cargo || o.status !== "delivered")
    throw new Problem("İade kodu, panelden gönderilip teslim edilen siparişe alınır.", 409);
  if (o.cargo.returnCode) throw new Problem("Bu siparişin iade kodu zaten var.", 409);
  const r = await call(env, "POST", "/returns", {
    key: `${o.id}-iade`,
    wait: 90_000,
    body: { orderId: o.cargo.id, handlerCode: RETURNS, paymentMethod: "ADVANCE" },
  });
  const made = (await r.json()) as {
    returnShipment?: { barcode?: string | null; handlerName?: string } | null;
    codeRefusal?: string | null;
  };
  const code = made.returnShipment?.barcode;
  if (!code)
    throw new Problem(
      `İade açıldı ama kod alınamadı: ${made.codeRefusal ?? "sebep yazmıyor"}. Basit Kargo panelinde İade / Değişim'den kodu oluştur.`,
      502,
    );
  await env.DB.prepare("UPDATE orders SET return_code = ? WHERE id = ?").bind(code, o.id).run();
  await mailReturn(env, o, code, made.returnShipment?.handlerName ?? "Sürat Kargo");
}

const NEXT: Record<string, OrderStatus> = {
  SHIPPED: "shipped",
  OUT_FOR_DELIVERY: "shipped",
  DELIVERED: "delivered",
  COMPLETED: "delivered",
};
/** States the atelier has to do something about. */
const TROUBLE: Record<string, string> = {
  NEEDS_SUPPORT: "Kargo firması destek istiyor",
  RETURNING: "Paket geri dönüyor",
  RETURNED: "Paket geri döndü",
  LOST: "Paket kayboldu",
};

async function follow(env: Cargo, o: Order) {
  const r = await call(env, "GET", `/v2/order/${encodeURIComponent(o.cargo!.id)}`);
  const s = (await r.json()) as Shipment;
  const code = s.shipmentInfo?.handlerShipmentCode;
  const to = NEXT[s.status];
  // an owner who was faster by hand is never set back
  const ahead =
    to === "delivered"
      ? o.status !== "delivered"
      : to && ["received", "preparing"].includes(o.status);
  if (ahead || (code && code !== o.shipping.trackingNo)) {
    const sent = await updateOrder(env, {
      id: o.id,
      ...(ahead && { status: to }),
      ...(code && { trackingNo: code }),
    });
    if (sent) await mailShipped(env, sent);
  }
  if (s.status === o.cargo!.state) return;
  await env.DB.prepare("UPDATE orders SET cargo_state = ? WHERE id = ?").bind(s.status, o.id).run();
  if (TROUBLE[s.status])
    await sendMail(env, (await readSite(env)).seller.email, {
      subject: `${TROUBLE[s.status]}: ${o.number}`,
      lines: [
        `${o.number} numaralı siparişin kargosunda sorun var: ${TROUBLE[s.status]}. Ayrıntısı Basit Kargo panelinde.`,
        `${o.shipping.carrier ?? ""}, takip no: ${code ?? o.shipping.trackingNo ?? ""}`,
      ],
    });
}

/** Asks for every parcel on its way (worker.mjs, twice an hour). One that fails does not stop the rest. */
export async function followCargo(env: Cargo) {
  if (!cargoEnabled(env)) return 0;
  const { results } = await env.DB.prepare(
    `SELECT id FROM orders WHERE cargo_id <> '' AND status IN ('received', 'preparing', 'shipped')
     AND cargo_state NOT IN ('RETURNED', 'LOST') ORDER BY created_at DESC LIMIT 40`,
  ).all<{ id: string }>();
  for (const { id } of results)
    try {
      await follow(env, (await readOrder(env, id))!);
    } catch (e) {
      console.error("cargo check failed", id, e);
    }
  return results.length;
}

/**
 * Before the payment: a town the carriers do not know would stop the parcel later. Answers with the
 * official names. When Basit Kargo can not be reached the sale goes on.
 */
export async function checkPlace(env: Cargo, address: unknown) {
  const a = (address ?? {}) as Record<string, unknown>;
  if (!cargoEnabled(env) || ![a.city, a.district, a.line].every((x) => typeof x === "string" && x))
    return address;
  const v = await call(env, "POST", "/address/validate", {
    body: { city: a.city, town: a.district, address: a.line },
    wait: 5_000,
  })
    .then(
      (r) =>
        r.json() as Promise<{ valid: boolean; message?: string; city?: string; town?: string }>,
    )
    .catch(() => null);
  if (!v) return address;
  if (!v.valid) throw new Problem(`Teslimat adresini kontrol et: ${v.message ?? "adres hatalı"}.`);
  return { ...a, city: v.city ?? a.city, district: v.town ?? a.district };
}
