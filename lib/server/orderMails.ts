import type { Order } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import type { Services } from "./account";
import { readSite } from "./content";
import { sendMail } from "./mail";
import { markPaid, readOrder, type Paid } from "./orders";

const itemLines = (o: Order) => o.items.map((i) => `${i.name}: ${formatTL(i.price)}`);
const totals = (o: Order) =>
  `${o.discount ? `İndirim: ${formatTL(o.discount)}. ` : ""}Toplam: ${formatTL(o.total)} (kargo ${o.shipping.price ? formatTL(o.shipping.price) : "ücretsiz"})`;
const place = ({ address: a }: Order) =>
  `${a.fullName}, ${a.phone}, ${a.line}, ${a.district} / ${a.city}`;

/** A mail that fails must never undo or repeat a paid order. */
const safely = (jobs: Promise<unknown>[]) =>
  Promise.allSettled(jobs).then((done) => {
    for (const r of done) if (r.status === "rejected") console.error("order mail failed", r.reason);
  });

/** Records the payment, then writes to the buyer and to the atelier, once per order. */
export async function settlePayment(env: Services, id: string, paid: Paid) {
  const result = await markPaid(env, id, paid);
  if (result === "again") return result;
  const o = (await readOrder(env, id))!;
  const atelier = (await readSite(env)).seller.email;
  if (result === "refund")
    await safely([
      sendMail(env, atelier, {
        subject: `İade gerekiyor: ${o.number}`,
        lines: [
          `${o.number} numaralı siparişin parası alındı ama sipariş tamamlanamadı. Bu ödemeyi iyzico panelinden iade et.`,
          `iyzico ödeme numarası: ${paid.paymentId}, tutar: ${formatTL(paid.amount)}`,
          place(o),
        ],
      }),
    ]);
  else
    await safely([
      sendMail(env, o.address.email!, {
        subject: `Siparişini aldık: ${o.number}`,
        lines: [
          `Teşekkürler ${o.address.fullName}! ${o.number} numaralı siparişini aldık. Kargoya verince tekrar yazacağız.`,
          ...itemLines(o),
          totals(o),
          `Teslimat adresi: ${place(o)}`,
        ],
      }),
      sendMail(env, atelier, {
        subject: `Yeni sipariş: ${o.number}`,
        lines: [
          `${o.number} numaralı sipariş ödendi.`,
          ...itemLines(o),
          totals(o),
          place(o),
          o.note ? `Sipariş notu: ${o.note}` : "",
        ].filter(Boolean),
      }),
    ]);
  return result;
}

export const mailReturn = async (env: Services, o: Order, code: string, carrier: string) => {
  const { seller } = await readSite(env);
  await safely([
    sendMail(env, o.address.email!, {
      subject: `İade kodun: ${o.number}`,
      code,
      lines: [
        `Merhaba ${o.address.fullName}, ${o.number} numaralı siparişinin iadesi için kargo kodun:`,
        `Paketi bu kodla ${carrier} şubesine ver. Kargo ücreti bize ait.`,
        "Ürünü kırılmayacak şekilde paketle ve cayma bildiriminden itibaren 14 gün içinde kargoya ver.",
        `İade adresi: ${seller.returnAddress}`,
      ],
    }),
  ]);
};

export const mailShipped = (env: Services, o: Order) =>
  safely([
    sendMail(env, o.address.email!, {
      subject: `Siparişin yola çıktı: ${o.number}`,
      lines: [
        `Merhaba ${o.address.fullName}, ${o.number} numaralı siparişini kargoya verdik.`,
        [o.shipping.carrier, o.shipping.trackingNo && `takip no: ${o.shipping.trackingNo}`]
          .filter(Boolean)
          .join(", "),
        o.shipping.trackingUrl ?? "",
        ...itemLines(o),
      ].filter(Boolean),
    }),
  ]);
