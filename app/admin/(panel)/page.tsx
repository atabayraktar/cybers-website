"use client";
import { formatTL } from "@/lib/cart/calc";
import { useAccount } from "@/lib/store/account";
import { useAdmin } from "@/lib/store/admin";
import { td, th } from "@/components/admin/ui";
import { STATUS_LABEL } from "@/components/account/OrderTimeline";
import { monthSummary } from "@/lib/admin/summary";

export default function Page() {
  const orders = useAccount((s) => s.orders);
  const products = useAdmin((s) => s.products);
  const monthly = new Map<string, number>();
  for (const o of orders) {
    const m = o.createdAt.slice(0, 7);
    monthly.set(m, (monthly.get(m) ?? 0) + o.total);
  }
  const month = monthSummary(orders);
  const soldOut = products.filter((p) => p.stock === 0);
  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-xl font-semibold">Özet</h1>
      <section>
        <h2 className="mb-2 font-medium">Bu ay ({month.label})</h2>
        <dl className="grid max-w-xl grid-cols-3 gap-3 text-sm">
          {[
            ["Sipariş", String(month.count)],
            ["Satış", formatTL(month.revenue)],
            ["Ortalama sepet", formatTL(month.average)],
          ].map(([k, v]) => (
            <div key={k} className="border border-neutral-300 p-3">
              <dt>{k}</dt>
              <dd className="text-lg font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
        {month.count === 0 && <p className="mt-2 text-sm">Bu ay henüz sipariş yok.</p>}
      </section>
      <section>
        <h2 className="mb-2 font-medium">Son siparişler</h2>
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th className={th}>No</th>
              <th className={th}>Tarih</th>
              <th className={th}>Tutar</th>
              <th className={th}>Durum</th>
            </tr>
          </thead>
          <tbody>
            {orders.slice(0, 5).map((o) => (
              <tr key={o.id}>
                <td className={td}>{o.number}</td>
                <td className={td}>{new Date(o.createdAt).toLocaleDateString("tr-TR")}</td>
                <td className={td}>{formatTL(o.total)}</td>
                <td className={td}>{STATUS_LABEL[o.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section>
        <h2 className="mb-2 font-medium">Aylık satış</h2>
        <ul className="text-sm">
          {[...monthly]
            .sort()
            .reverse()
            .map(([m, t]) => (
              <li key={m}>
                {m}: {formatTL(t)}
              </li>
            ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-2 font-medium">Tükenen ürünler ({soldOut.length})</h2>
        <ul className="text-sm">
          {soldOut.map((p) => (
            <li key={p.id}>{p.name}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
