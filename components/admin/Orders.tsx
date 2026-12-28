"use client";
import { useEffect, useState } from "react";
import { STATUS_LABEL } from "@/components/account/OrderTimeline";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { monthSummary } from "@/lib/admin/summary";
import type { Order, OrderStatus } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { adminFetch } from "@/lib/store/admin";
import { CargoBox } from "./CargoBox";
import { Chips, pastel } from "./ui";

const STATUSES = Object.keys(STATUS_LABEL) as OrderStatus[];

type Save = (change: object) => Promise<void>;

export function Orders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState("");
  const ask = async (change?: object) => {
    try {
      setOrders((await adminFetch<{ orders: Order[] }>("siparis", change)).orders);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- filled from the server on open
  useEffect(() => void ask(), []);
  const [cargo, setCargo] = useState("");
  useEffect(() => {
    adminFetch<{ balance: number }>("kargo")
      .then((r) => setCargo(`Basit Kargo bakiyesi: ${formatTL(r.balance)}`))
      .catch((e: Error) => setCargo(e.message));
  }, [orders]);
  if (!orders) return <p className="font-mono text-sm">{error || "yükleniyor…"}</p>;
  const month = monthSummary(orders.filter((o) => STATUSES.includes(o.status)));
  return (
    <div className="flex flex-col gap-5">
      {error && (
        <p role="alert" className="bg-[#ff8a8a] px-4 py-3 font-mono text-sm">
          {error}
        </p>
      )}
      <p className="font-mono text-sm">
        {month.label}: {month.count} sipariş · {formatTL(month.revenue)}
        {cargo && (
          <>
            <br />
            {cargo}
          </>
        )}
      </p>
      {orders.length === 0 && <p className="font-mono text-sm">sipariş yok.</p>}
      <ul className="grid items-start gap-5 xl:grid-cols-2">
        {orders.map((o) => (
          // a shipment made or cancelled fills the fields anew
          <OrderCard key={o.id + (o.cargo?.id ?? "")} o={o} save={ask} onOrders={setOrders} />
        ))}
      </ul>
    </div>
  );
}

function OrderCard({
  o,
  save,
  onOrders,
}: {
  o: Order;
  save: Save;
  onOrders: (l: Order[]) => void;
}) {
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
        {o.note && (
          <p className="bg-[#fff06b] px-3 py-2 break-words whitespace-pre-line">not: {o.note}</p>
        )}
        {!STATUSES.includes(o.status) && (
          <p className="bg-[#ff8a8a] px-3 py-2">
            ödeme alındı ama sipariş tamamlanamadı. iyzico panelinden iade et.
          </p>
        )}
        <Chips
          label="Sipariş durumu"
          value={o.status}
          onChange={(s) => void save({ id: o.id, status: s })}
          options={STATUSES.map((id) => ({ id, label: STATUS_LABEL[id] }))}
        />
        {STATUSES.includes(o.status) && <CargoBox o={o} onOrders={onOrders} />}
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
            onClick={() => void save({ id: o.id, carrier, trackingNo: no })}
          />
        </div>
      </div>
    </li>
  );
}
