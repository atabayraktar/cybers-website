"use client";
import { useState } from "react";
import { AddressForm } from "@/components/checkout/AddressForm";
import { Button } from "@/components/ui/Button";
import { emptyAddress, validateAddress, type AddressInput } from "@/lib/checkout/validate";
import { useAccount } from "@/lib/store/account";

export function AddressesTab() {
  const { addresses, saveAddress, removeAddress, setDefaultAddress } = useAccount();
  const [edit, setEdit] = useState<{ id?: string; v: AddressInput } | null>(null);
  const [errors, setErrors] = useState({});

  if (edit)
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const er = validateAddress(edit.v, false);
          setErrors(er);
          if (Object.keys(er).length) return;
          saveAddress({
            ...edit.v,
            id: edit.id,
            isDefault: addresses.find((a) => a.id === edit.id)?.isDefault,
          });
          setEdit(null);
        }}
      >
        <AddressForm
          value={edit.v}
          errors={errors}
          onChange={(v) => setEdit({ ...edit, v })}
          showEmail={false}
        />
        <div className="flex gap-2">
          <Button type="submit" label="kaydet" pastel={3} />
          <Button type="button" label="vazgeç" variant="ghost" onClick={() => setEdit(null)} />
        </div>
      </form>
    );
  return (
    <div className="flex flex-col gap-4">
      {addresses.length === 0 && <p className="font-mono text-sm">kayıtlı adresin yok.</p>}
      {addresses.map((a) => (
        <div
          key={a.id}
          className="flex flex-col gap-3 rounded-(--r) border-2 border-ink p-4 font-mono text-sm"
        >
          <p>
            <strong>{a.fullName}</strong>{" "}
            {a.isDefault && <span className="rounded-(--r) bg-c3 px-2 text-c3-on">varsayılan</span>}
            <br />
            {a.line}, {a.district} / {a.city} {a.postalCode}
            <br />
            {a.phone}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              label="düzenle"
              variant="ghost"
              onClick={() =>
                setEdit({ id: a.id, v: { ...emptyAddress, ...a, email: a.email ?? "" } })
              }
            />
            {!a.isDefault && (
              <Button
                type="button"
                label="varsayılan yap"
                variant="ghost"
                onClick={() => setDefaultAddress(a.id)}
              />
            )}
            <Button type="button" label="sil" variant="ghost" onClick={() => removeAddress(a.id)} />
          </div>
        </div>
      ))}
      <Button
        type="button"
        label="yeni adres ekle"
        className="self-start"
        onClick={() => {
          setErrors({});
          setEdit({ v: emptyAddress });
        }}
      />
    </div>
  );
}
