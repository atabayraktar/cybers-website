"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { moveItem, slugify } from "@/lib/admin/array";
import type { Product } from "@/lib/api/types";
import { useAdmin } from "@/lib/store/admin";
import { ImageUpload } from "./ImageUpload";
import { btn, inp } from "./ui";

export function ProductForm({ id }: { id: string }) {
  const router = useRouter();
  const categories = useAdmin((s) => s.categories);
  const existing = useAdmin((s) => s.products.find((p) => p.id === id));
  const [p, setP] = useState<Product>(
    () =>
      existing ?? {
        id: `p${Date.now().toString(36)}`,
        slug: "",
        name: "",
        categoryId: categories[0]?.id ?? "",
        price: 500,
        stock: 1,
        sizeText: "",
        description: "",
        images: [],
        createdAt: new Date().toISOString(),
        published: false,
      },
  );
  const [error, setError] = useState("");
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const text = (k: "name" | "slug" | "sizeText") => (e: React.ChangeEvent<HTMLInputElement>) =>
    set(k, e.target.value);

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!p.name.trim()) return setError("Ürün adı gerekli.");
    useAdmin.getState().saveProduct({ ...p, slug: p.slug || slugify(p.name) });
    router.push("/admin/urunler");
  }
  return (
    <form onSubmit={save} className="flex max-w-2xl flex-col gap-3 text-sm">
      <h1 className="text-xl font-semibold">{existing ? "Ürünü düzenle" : "Yeni ürün"}</h1>
      <label className="flex flex-col gap-1">
        Ad
        <input className={inp} value={p.name} onChange={text("name")} />
      </label>
      <label className="flex flex-col gap-1">
        Slug
        <input
          className={inp}
          value={p.slug}
          placeholder={slugify(p.name)}
          onChange={text("slug")}
        />
      </label>
      <label className="flex flex-col gap-1">
        Kategori
        <select
          className={inp}
          value={p.categoryId}
          onChange={(e) => set("categoryId", e.target.value)}
        >
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1">
          Fiyat (TL)
          <input
            type="number"
            min={0}
            className={inp}
            value={p.price}
            onChange={(e) => set("price", Number(e.target.value))}
          />
        </label>
        <label className="flex flex-col gap-1">
          Stok
          <input
            type="number"
            min={0}
            className={inp}
            value={p.stock}
            onChange={(e) => set("stock", Number(e.target.value))}
          />
        </label>
      </div>
      <label className="flex flex-col gap-1">
        Ölçü
        <input className={inp} value={p.sizeText} onChange={text("sizeText")} />
      </label>
      <label className="flex flex-col gap-1">
        Açıklama
        <textarea
          rows={4}
          className={inp}
          value={p.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </label>
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1">Görseller</legend>
        {p.images.map((im, i) => (
          <div key={im.src + i} className="flex items-center gap-2">
            <Image
              src={im.src}
              alt={im.alt}
              unoptimized
              width={48}
              height={60}
              className="aspect-4/5 w-12 object-contain"
            />
            <span className="flex-1 truncate">{im.alt}</span>
            <button
              type="button"
              className={btn}
              aria-label="Yukarı"
              onClick={() => set("images", moveItem(p.images, i, -1))}
            >
              ↑
            </button>
            <button
              type="button"
              className={btn}
              aria-label="Aşağı"
              onClick={() => set("images", moveItem(p.images, i, 1))}
            >
              ↓
            </button>
            <button
              type="button"
              className={btn}
              onClick={() =>
                set(
                  "images",
                  p.images.filter((_, k) => k !== i),
                )
              }
            >
              Sil
            </button>
          </div>
        ))}
        <ImageUpload alt={p.name} onUse={(im) => set("images", [...p.images, im])} />
      </fieldset>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={p.published}
          onChange={(e) => set("published", e.target.checked)}
        />
        Yayında (kapalıysa taslak)
      </label>
      {error && (
        <p role="alert" className="font-semibold">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" className={btn}>
          Kaydet
        </button>
        <button type="button" className={btn} onClick={() => router.push("/admin/urunler")}>
          Vazgeç
        </button>
      </div>
    </form>
  );
}
