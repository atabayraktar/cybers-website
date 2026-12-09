"use client";
import Link from "next/link";
import { useState } from "react";
import { btn, inp, td, th } from "@/components/admin/ui";
import { formatTL } from "@/lib/cart/calc";
import { useAdmin } from "@/lib/store/admin";

export default function Page() {
  const products = useAdmin((s) => s.products);
  const categories = useAdmin((s) => s.categories);
  const [q, setQ] = useState("");
  const list = products.filter((p) =>
    p.name.toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr")),
  );
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Ürünler</h1>
        <Link href="/admin/urunler/new" className={btn}>
          Yeni ürün
        </Link>
      </div>
      <input
        aria-label="Ara"
        placeholder="Ara…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        className={`${inp} max-w-sm`}
      />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr>
              <th className={th}>Ad</th>
              <th className={th}>Kategori</th>
              <th className={th}>Fiyat</th>
              <th className={th}>Stok</th>
              <th className={th}>Durum</th>
              <th className={th} />
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id}>
                <td className={td}>{p.name}</td>
                <td className={td}>{categories.find((c) => c.id === p.categoryId)?.name}</td>
                <td className={td}>{formatTL(p.price)}</td>
                <td className={td}>{p.stock}</td>
                <td className={td}>{p.published ? "Yayında" : "Taslak"}</td>
                <td className={td}>
                  <span className="flex gap-2">
                    <Link href={`/admin/urunler/${p.id}`} className={btn}>
                      Düzenle
                    </Link>
                    <button
                      type="button"
                      className={btn}
                      onClick={() =>
                        confirm(`${p.name} silinsin mi?`) && useAdmin.getState().deleteProduct(p.id)
                      }
                    >
                      Sil
                    </button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p className="p-2 text-sm">Ürün bulunamadı.</p>}
      </div>
    </div>
  );
}
