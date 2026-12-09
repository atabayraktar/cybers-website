import { Field } from "@/components/ui/Field";
import type { AddressErrors, AddressInput } from "@/lib/checkout/validate";

type Props = {
  value: AddressInput;
  errors: AddressErrors;
  onChange: (v: AddressInput) => void;
  showEmail?: boolean;
};

export function AddressForm({ value, errors, onChange, showEmail = true }: Props) {
  const f = (k: keyof AddressInput, label: string, extra = {}) => (
    <Field
      label={label}
      value={value[k]}
      error={errors[k]}
      onChange={(e) => onChange({ ...value, [k]: e.target.value })}
      {...extra}
    />
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {f("fullName", "ad soyad", { autoComplete: "name" })}
      {showEmail && f("email", "e-posta", { type: "email", autoComplete: "email" })}
      {f("phone", "telefon", { type: "tel", autoComplete: "tel" })}
      {f("city", "il", { autoComplete: "address-level1" })}
      {f("district", "ilçe", { autoComplete: "address-level2" })}
      {f("postalCode", "posta kodu", { inputMode: "numeric", autoComplete: "postal-code" })}
      <div className="sm:col-span-2">
        {f("line", "açık adres", { autoComplete: "street-address" })}
      </div>
    </div>
  );
}
