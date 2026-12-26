"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { moveItem, slugify } from "@/lib/admin/array";
import type { Category } from "@/lib/api/types";
import { useAdmin } from "@/lib/store/admin";
import { Box, pastel, RowTools } from "./ui";

export function Categories() {
  const categories = useAdmin((s) => s.draft!.categories);
  const products = useAdmin((s) => s.draft!.products);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const list = [...categories].sort((a, b) => a.order - b.order);
  const save = (c: Category[]) => {
    setNote("");
    useAdmin.getState().patch({ categories: c.map((x, i) => ({ ...x, order: i + 1 })) });
  };
  return (
    <div className="max-w-3xl">
      <Box title="kategoriler" hint="shop'taki sıra da bu" color={pastel(2)}>
        <ul className="flex flex-col gap-3">
          {list.map((c, i) => {
            const n = products.filter((p) => p.categoryId === c.id).length;
            return (
              <li key={c.id} className="flex flex-wrap items-end gap-3">
                <Field
                  className="min-w-40 flex-1"
                  label={`${n} ürün`}
                  aria-label={`Kategori adı: ${c.name}`}
                  value={c.name}
                  onChange={(e) =>
                    save(list.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)))
                  }
                />
                <RowTools
                  i={i}
                  count={list.length}
                  name={c.name}
                  onMove={(d) => save(moveItem(list, i, d))}
                  onRemove={() =>
                    n
                      ? setNote(`${c.name} silinemez: içinde ${n} ürün var. önce onları taşı.`)
                      : save(list.filter((x) => x.id !== c.id))
                  }
                />
              </li>
            );
          })}
        </ul>
        <p role="status" className="min-h-4 font-mono text-xs font-bold">
          {note}
        </p>
        <form
          className="flex flex-wrap items-end gap-3 border-t-2 border-ink pt-4"
          onSubmit={(e) => {
            e.preventDefault();
            const slug = slugify(name);
            if (!slug) return;
            if (list.some((c) => c.slug === slug)) return setNote("bu kategori zaten var.");
            save([...list, { id: slug, slug, name: name.trim(), order: 0 }]);
            setName("");
          }}
        >
          <Field
            className="min-w-40 flex-1"
            label="yeni kategori"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" label="ekle" pastel={4} />
        </form>
      </Box>
    </div>
  );
}
