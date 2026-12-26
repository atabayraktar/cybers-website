"use client";
import { useEffect, useState } from "react";
import { STATUS_LABEL } from "@/components/account/OrderTimeline";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { monthSummary } from "@/lib/admin/summary";
import type { Order, OrderStatus } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { useAccount } from "@/lib/store/account";
import { Chips, pastel } from "./ui";

const STATUSES = Object.keys(STATUS_LABEL) as OrderStatus[];

export function Orders() {
  const orders = useAccount((s) => s.orders);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    void Promise.resolve(useAccount.persist.rehydrate()).then(() => setReady(true));
  }, []);
  if (!ready) return <p className="font-mono text-sm">yükleniyor…</p>;
  const month = monthSummary(orders);
  return (
    <div className="flex flex-col gap-5">
      <p className="bg-[#fff06b] px-4 py-3 font-mono text-sm">
        burada sadece bu tarayıcıda verilen deneme siparişleri var. gerçek siparişler için sitenin
        bir sunucuya bağlanması gerekiyor.
      </p>
      <p className="font-mono text-sm">
        {month.label}: {month.count} sipariş · {formatTL(month.revenue)}
      </p>
      {orders.length === 0 && <p className="font-mono text-sm">sipariş yok.</p>}
      <ul className="grid items-start gap-5 xl:grid-cols-2">
        {orders.map((o) => (
          <OrderCard key={o.id} o={o} />
        ))}
      </ul>
    </div>
  );
}

function OrderCard({ o }: { o: Order }) {
  const [carrier, setCarrier] = useState(o.shipping.carrier ?? "");
  const [no, setNo] = useState(o.shipping.trackingNo ?? "");
  const same = carrier === (o.shipping.carrier ?? "") && no === (o.shipping.trackingNo ?? "");
  return (
    <li className="border-2 border-ink font-mono text-sm">
      <header
        style={{ background: pastel(STATUSES.indexOf(o.status) + 1) }}
        className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink px-4 py-3"
      >
        <strong>{o.number}</strong>
        <span>
          {new Date(o.createdAt).toLocaleDateString("tr-TR")} · {formatTL(o.total)}
        </span>
      </header>
      <div className="flex flex-col gap-4 p-4">
        <p>{o.items.map((i) => i.name).join(", ")}</p>
        <p>
          {o.address.fullName}
          <br />
          {o.address.line}, {o.address.district} / {o.address.city}
          <br />
          {o.address.phone}
        </p>
        <Chips
          label="Sipariş durumu"
          value={o.status}
          onChange={(s) => useAccount.getState().setOrderStatus(o.id, s)}
          options={STATUSES.map((id) => ({ id, label: STATUS_LABEL[id] }))}
        />
        <div className="flex flex-wrap items-end gap-3">
          <Field
            className="min-w-32 flex-1"
            label="kargo firması"
            value={carrier}
            onChange={(e) => setCarrier(e.target.value)}
          />
          <Field
            className="min-w-32 flex-1"
            label="takip no"
            value={no}
            onChange={(e) => setNo(e.target.value)}
          />
          <Button
            type="button"
            label="kaydet"
            disabled={same}
            onClick={() => useAccount.getState().setTracking(o.id, carrier, no)}
          />
        </div>
      </div>
    </li>
  );
}
