"use client";
import { useState } from "react";
import { Field } from "@/components/ui/Field";
import type { Parcel } from "@/lib/api/types";

const SIDES: [keyof Parcel, string][] = [
  ["width", "en (cm)"],
  ["depth", "boy (cm)"],
  ["height", "yükseklik (cm)"],
  ["weight", "ağırlık (kg)"],
];
const num = (s: string) => Number(s.replace(",", ".")) || 0;

/** Keeps what is typed, so "1,5" can be written with its comma. */
export function ParcelFields({
  value,
  onChange,
}: {
  value: Parcel;
  onChange: (p: Parcel) => void;
}) {
  const [typed, setTyped] = useState<Partial<Record<keyof Parcel, string>>>({});
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {SIDES.map(([k, label]) => {
        const t = typed[k];
        return (
          <Field
            key={k}
            label={label}
            inputMode="decimal"
            value={t !== undefined && num(t) === value[k] ? t : String(value[k]).replace(".", ",")}
            onChange={(e) => {
              setTyped({ ...typed, [k]: e.target.value });
              onChange({ ...value, [k]: num(e.target.value) });
            }}
          />
        );
      })}
    </div>
  );
}
