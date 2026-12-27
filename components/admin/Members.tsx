"use client";
import { useEffect, useState } from "react";
import { Field } from "@/components/ui/Field";
import type { Member } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { adminFetch } from "@/lib/store/admin";
import { pastel } from "./ui";

const plain = (s: string) => s.toLocaleLowerCase("tr");

export function Members() {
  const [members, setMembers] = useState<Member[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => {
    adminFetch<{ members: Member[] }>("uyeler")
      .then((r) => setMembers(r.members))
      .catch((e: Error) => setError(e.message));
  }, []);
  if (!members)
    return (
      <p role="status" className="font-mono text-sm">
        {error || "yükleniyor…"}
      </p>
    );
  const shown = members.filter((m) => plain(`${m.name} ${m.email} ${m.phone}`).includes(plain(q)));
  return (
    <div className="flex flex-col gap-5">
      <p className="font-mono text-sm">{members.length} üye</p>
      <Field
        className="max-w-md"
        label="isim, mail ya da telefon ara"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {shown.length === 0 && (
        <p className="font-mono text-sm">
          {members.length ? "eşleşen üye yok." : "henüz üye yok."}
        </p>
      )}
      <ul className="grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((m, i) => (
          <li key={m.id} className="min-w-0 border-2 border-ink font-mono text-sm">
            <header
              style={{ background: pastel(i) }}
              className="border-b-2 border-ink px-4 py-3 font-bold break-words"
            >
              {m.name}
            </header>
            <div className="flex flex-col gap-1 p-4">
              <a href={`mailto:${m.email}`} className="break-all underline underline-offset-4">
                {m.email}
              </a>
              {m.phone && <p>{m.phone}</p>}
              <p>üyelik: {new Date(m.createdAt).toLocaleDateString("tr-TR")}</p>
              <p>{m.orders ? `${m.orders} sipariş · ${formatTL(m.spent)}` : "sipariş yok"}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
