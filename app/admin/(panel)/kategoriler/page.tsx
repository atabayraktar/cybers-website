"use client";
import { useState } from "react";
import { btn, inp } from "@/components/admin/ui";
import { moveItem, slugify } from "@/lib/admin/array";
import type { Category } from "@/lib/api/types";
import { useAdmin } from "@/lib/store/admin";

export default function Page() {
  const categories = useAdmin((s) => s.categories);
  const [name, setName] = useState("");
  const save = (c: Category[]) =>
    useAdmin.getState().patch({ categories: c.map((x, i) => ({ ...x, order: i })) });
  const sorted = [...categories].sort((a, b) => a.order - b.order);
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <h1 className="text-xl font-semibold">Kategoriler</h1>
      <ul className="flex flex-col gap-2 text-sm">
        {sorted.map((c, i) => (
          <li key={c.id} className="flex items-center gap-2">
            <span className="flex-1">{c.name}</span>
            <button
              type="button"
              className={btn}
              aria-label="Yukarı"
              onClick={() => save(moveItem(sorted, i, -1))}
            >
              ↑
            </button>
            <button
              type="button"
              className={btn}
              aria-label="Aşağı"
              onClick={() => save(moveItem(sorted, i, 1))}
            >
              ↓
            </button>
            <button
              type="button"
              className={btn}
              onClick={() => save(sorted.filter((x) => x.id !== c.id))}
            >
              Sil
            </button>
          </li>
        ))}
      </ul>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) {
            save([
              ...sorted,
              {
                id: `c${Date.now().toString(36)}`,
                slug: slugify(name),
                name: name.trim(),
                order: sorted.length,
              },
            ]);
            setName("");
          }
        }}
      >
        <input
          aria-label="Yeni kategori"
          placeholder="Yeni kategori"
          className={inp}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit" className={btn}>
          Ekle
        </button>
      </form>
    </div>
  );
}
