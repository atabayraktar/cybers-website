"use client";
import { useState } from "react";
import { AddressForm } from "@/components/checkout/AddressForm";
import { Button } from "@/components/ui/Button";
import { emptyAddress, validateAddress, type AddressInput } from "@/lib/checkout/validate";
import { useAuth } from "@/lib/store/auth";

export function AddressesTab() {
  const { addresses, act } = useAuth();
  const [problem, setProblem] = useState("");
  const run = async (action: string, body: object) => {
    const error = await act(action, body);
    setProblem(error ?? "");
    return !error;
  };
  const alert = problem && (
    <p role="alert" className="font-mono text-xs text-[#d92d20]">
      {problem}
    </p>
  );
  const [edit, setEdit] = useState<{ id?: string; v: AddressInput } | null>(null);
  const [errors, setErrors] = useState({});

  if (edit)
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const er = validateAddress(edit.v, false);
          setErrors(er);
          if (Object.keys(er).length) return;
          if (await run("adres", { ...edit.v, id: edit.id })) setEdit(null);
        }}
      >
        <AddressForm
          value={edit.v}
          errors={errors}
          onChange={(v) => setEdit({ ...edit, v })}
          showEmail={false}
        />
        {alert}
        <div className="flex gap-2">
          <Button type="submit" label="kaydet" pastel={3} />
          <Button
            type="button"
            label="vazgeç"
            variant="ghost"
            onClick={() => {
              setProblem("");
              setEdit(null);
            }}
          />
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
            {a.line}, {a.district} / {a.city}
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
                onClick={() => run("adres-varsayilan", { id: a.id })}
              />
            )}
            <Button
              type="button"
              label="sil"
              variant="ghost"
              onClick={() => run("adres-sil", { id: a.id })}
            />
          </div>
        </div>
      ))}
      {alert}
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
