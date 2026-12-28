"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { CargoQuote, Order, Parcel } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { adminFetch, useAdmin } from "@/lib/store/admin";
import { ParcelFields } from "./ParcelFields";
import { Chips } from "./ui";

const STATE: Record<string, string> = {
  NEW: "kod iptal edilmiş",
  READY_TO_SHIP: "kargoya verilmeyi bekliyor",
  SHIPPED: "yolda",
  OUT_FOR_DELIVERY: "dağıtımda",
  DELIVERED: "teslim edildi",
  COMPLETED: "teslim edildi",
  DELAYED: "gecikiyor",
  NEEDS_SUPPORT: "destek gerekiyor, Basit Kargo paneline bak",
  RETURNING: "geri dönüyor",
  RETURNED: "geri döndü",
  LOST: "kayıp, Basit Kargo'ya yaz",
};
const BAD = ["NEEDS_SUPPORT", "RETURNING", "RETURNED", "LOST"];

/** Books the parcel at Basit Kargo: box, prices, one click for the code, then the label. */
export function CargoBox({ o, onOrders }: { o: Order; onOrders: (l: Order[]) => void }) {
  const usual = useAdmin((s) => s.draft?.site.parcel);
  const [own, setOwn] = useState<Parcel | null>(null);
  const [quotes, setQuotes] = useState<CargoQuote[] | null>(null);
  const [carrier, setCarrier] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const run = async (job: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
    setSure(false);
  };

  const change = (body: object) =>
    run(async () =>
      onOrders((await adminFetch<{ orders: Order[] }>("kargo", { ...body, id: o.id })).orders),
    );
  const problem = error && (
    <p role="alert" className="bg-[#ff8a8a] px-3 py-2">
      {error}
    </p>
  );

  if (o.cargo) {
    const waiting = o.cargo.state === "READY_TO_SHIP" || o.cargo.state === "NEW";
    return (
      <div className="flex flex-col gap-3 border-2 border-ink p-3">
        <p className={BAD.includes(o.cargo.state) ? "bg-[#ff8a8a] px-3 py-2" : ""}>
          {o.shipping.carrier}: {STATE[o.cargo.state] ?? o.cargo.state}
          <br />
          kargo kodu: <strong>{o.cargo.barcode}</strong>
        </p>
        <div className="flex flex-wrap gap-2">
          <a
            href={`/api/admin/kargo?id=${encodeURIComponent(o.id)}`}
            target="_blank"
            className="inline-flex min-h-11 items-center bg-ink px-6 text-white hover:bg-[#fff06b] hover:text-ink"
          >
            etiketi aç
          </a>
          {waiting && (
            <Button
              type="button"
              variant="ghost"
              disabled={busy}
              label={sure ? "emin misin? iptal et" : "kargo kodunu iptal et"}
              onClick={() => (sure ? void change({ do: "cancel" }) : setSure(true))}
            />
          )}
        </div>
        {o.cargo.returnCode ? (
          <p>
            iade kodu: <strong>{o.cargo.returnCode}</strong> (müşteriye maille gitti)
          </p>
        ) : (
          o.status === "delivered" && (
            <Button
              type="button"
              variant="ghost"
              className="self-start"
              disabled={busy}
              label={sure ? "emin misin? ücreti bakiyeden düşer" : "iade kodu oluştur"}
              onClick={() => (sure ? void change({ do: "return" }) : setSure(true))}
            />
          )
        )}
        {problem}
      </div>
    );
  }
  if (o.status === "shipped" || o.status === "delivered" || !usual) return null;

  const parcel = own ?? usual;
  const picked = quotes?.find((q) => q.code === carrier);
  return (
    <div className="flex flex-col gap-3 border-2 border-ink p-3">
      <ParcelFields
        value={parcel}
        onChange={(p) => {
          setOwn(p);
          setQuotes(null);
        }}
      />
      {problem}
      {quotes?.length === 0 && <p>bu paketi bu adrese taşıyan firma yok.</p>}
      {!!quotes?.length && (
        <Chips
          label="Kargo firması"
          value={carrier}
          onChange={setCarrier}
          options={quotes.map((q) => ({ id: q.code, label: `${q.name} ${formatTL(q.price)}` }))}
        />
      )}
      {picked ? (
        <Button
          type="button"
          className="self-start"
          disabled={busy}
          label={busy ? "oluşturuluyor…" : "kargo kodu oluştur"}
          onClick={() => void change({ do: "create", parcel, carrier: picked.code })}
        />
      ) : (
        <Button
          type="button"
          className="self-start"
          disabled={busy}
          label={busy ? "bakılıyor…" : "kargo fiyatlarını göster"}
          onClick={() =>
            void run(async () => {
              const r = await adminFetch<{ quotes: CargoQuote[] }>("kargo", {
                do: "quotes",
                id: o.id,
                parcel,
              });
              setQuotes(r.quotes);
              // HepsiJET unless it does not go there
              setCarrier((r.quotes.find((q) => q.code === "HEPSIJET") ?? r.quotes[0])?.code ?? "");
            })
          }
        />
      )}
    </div>
  );
}
