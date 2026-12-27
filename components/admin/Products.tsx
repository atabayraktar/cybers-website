"use client";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { Product } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { useAdmin } from "@/lib/store/admin";
import { onColor } from "@/lib/theme/contrast";
import { ProductDrawer } from "./ProductDrawer";
import { Chips, pastel } from "./ui";

type Status = "live" | "out" | "hidden" | "all";
const STATUS: Record<Status, (p: Product) => boolean> = {
  live: (p) => p.published && p.stock > 0,
  out: (p) => p.published && p.stock === 0,
  hidden: (p) => !p.published,
  all: () => true,
};
const LABEL: Record<Status, string> = {
  live: "satışta",
  out: "tükendi",
  hidden: "gizli",
  all: "hepsi",
};
const lower = (s: string) => s.toLocaleLowerCase("tr");

export function Products() {
  const products = useAdmin((s) => s.draft!.products);
  const categories = useAdmin((s) => s.draft!.categories);
  const [status, setStatus] = useState<Status>("live");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const found = useMemo(
    () =>
      products.filter(
        (p) => (cat === "all" || p.categoryId === cat) && lower(p.name).includes(lower(q.trim())),
      ),
    [products, cat, q],
  );
  const list = found.filter(STATUS[status]);

  function add() {
    const id = `p${Date.now().toString(36)}`;
    const product: Product = {
      id,
      slug: "",
      name: "",
      categoryId: cat === "all" ? (categories[0]?.id ?? "") : cat,
      price: 500,
      stock: 1,
      sizeText: "",
      description: "",
      images: [],
      createdAt: new Date().toISOString(),
      published: false,
    };
    useAdmin.getState().patch({ products: [product, ...products] });
    setStatus("hidden");
    setQ("");
    setOpen(id);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-3">
        <input
          type="search"
          aria-label="Ürün ara"
          placeholder="ürün ara…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="min-h-11 min-w-48 flex-1 border-2 border-ink bg-page px-3 font-mono text-sm"
        />
        <Button type="button" label="+ yeni ürün" pastel={2} onClick={add} />
      </div>
      <div className="flex flex-col gap-2">
        <Chips
          label="Durum"
          value={status}
          onChange={setStatus}
          options={(Object.keys(STATUS) as Status[]).map((id) => ({
            id,
            label: LABEL[id],
            count: found.filter(STATUS[id]).length,
          }))}
        />
        <Chips
          label="Kategori"
          value={cat}
          onChange={setCat}
          options={[
            { id: "all", label: "tüm kategoriler" },
            ...categories.map((c) => ({ id: c.id, label: c.name })),
          ]}
        />
      </div>
      {list.length === 0 ? (
        <p className="py-16 text-center font-mono text-sm">burada ürün yok.</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(10.5rem,44%),1fr))] gap-3">
          {list.map((p) => (
            <Card key={p.id} p={p} on={open === p.id} onOpen={() => setOpen(p.id)} />
          ))}
        </ul>
      )}
      <ProductDrawer id={open} onClose={() => setOpen(null)} />
    </div>
  );
}

const hash = (id: string) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 0);

function Card({ p, on, onOpen }: { p: Product; on: boolean; onOpen: () => void }) {
  const img = p.images[0];
  const state = !p.published ? "gizli" : p.stock === 0 ? "tükendi" : null;
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        style={{
          background: img?.bg ?? pastel(hash(p.id)),
          color: img?.bg && onColor(img.bg),
        }}
        className={`group flex h-full w-full flex-col text-left outline-2 transition-[outline-color] duration-150 ${on ? "outline-ink" : "outline-transparent hover:outline-ink"}`}
      >
        <span className="relative block aspect-square w-full overflow-hidden">
          {img ? (
            <Image
              src={img.src}
              alt=""
              fill
              unoptimized
              sizes="12rem"
              className={`transition-transform duration-300 group-hover:scale-105 ${img.transparent ? "object-contain p-[12%]" : "object-cover"} ${state ? "opacity-60 grayscale" : ""}`}
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center font-mono text-xs">
              fotoğraf yok
            </span>
          )}
          {state && (
            <span className="absolute left-2 top-2 bg-ink px-2 py-1 font-mono text-[11px] text-white">
              {state}
            </span>
          )}
        </span>
        <span className="flex flex-1 flex-col justify-between gap-2 p-3">
          <span className="line-clamp-2 text-sm leading-snug font-medium">
            {p.name || "adsız ürün"}
          </span>
          <span className="flex items-center justify-between gap-2 font-mono text-xs">
            <span className="bg-ink px-2 py-1 text-white tabular-nums">{formatTL(p.price)}</span>
            {p.stock > 1 && <span>{p.stock} adet</span>}
          </span>
        </span>
      </button>
    </li>
  );
}
