"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { emptyAddress, validateAddress, type AddressInput } from "@/lib/checkout/validate";
import { useAccount } from "@/lib/store/account";
import { useAuth } from "@/lib/store/auth";
import { AddressForm } from "./AddressForm";

/** Logged out: guest form. Logged in: saved-address picker (prefilled with default) or a new address. */
export function InfoStep({ onDone }: { onDone: (a: AddressInput) => void }) {
  const user = useAuth((s) => s.user);
  const addresses = useAccount((s) => s.addresses);
  const saved = addresses.find((a) => a.isDefault) ?? addresses[0];
  const [pick, setPick] = useState<string | "new">(saved?.id ?? "new");
  const [v, setV] = useState<AddressInput>({
    ...emptyAddress,
    fullName: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
  });
  const [errors, setErrors] = useState({});
  const usingSaved = !!user && pick !== "new" && addresses.some((a) => a.id === pick);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (usingSaved) {
      const a = addresses.find((x) => x.id === pick)!;
      return onDone({ ...emptyAddress, ...a, email: user?.email ?? a.email ?? "" });
    }
    const er = validateAddress(v);
    setErrors(er);
    if (!Object.keys(er).length) onDone(v);
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      {user && addresses.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 font-mono text-xs">kayıtlı adreslerin</legend>
          {[
            ...addresses.map((a) => ({
              id: a.id,
              text: `${a.fullName}, ${a.line}, ${a.district}/${a.city}`,
            })),
            { id: "new", text: "yeni adres" },
          ].map((o) => (
            <label
              key={o.id}
              className="flex min-h-11 items-center gap-3 rounded-(--r) border-2 border-ink px-3 font-mono text-sm"
            >
              <input
                type="radio"
                name="addr"
                checked={pick === o.id}
                onChange={() => setPick(o.id)}
                className="size-4 accent-black"
              />
              {o.text}
            </label>
          ))}
        </fieldset>
      )}
      {!usingSaved && <AddressForm value={v} errors={errors} onChange={setV} />}
      <Button type="submit" label="devam et" pastel={3} className="self-start" />
    </form>
  );
}
