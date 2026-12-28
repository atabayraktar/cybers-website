"use client";
import { Area, Box, pastel } from "./ui";
import { ParcelFields } from "./ParcelFields";
import { Field } from "@/components/ui/Field";
import type { SiteData } from "@/lib/api/types";
import { useAdmin } from "@/lib/store/admin";

const SELLER: [keyof SiteData["seller"], string][] = [
  ["name", "ad soyad / ticaret unvanı"],
  ["brand", "işletme adı"],
  ["taxOffice", "vergi dairesi"],
  ["taxNo", "vergi kimlik no"],
  ["mersis", "MERSİS no (esnafta boş)"],
  ["phone", "telefon"],
  ["email", "e-posta"],
  ["kep", "KEP adresi"],
  ["chamber", "meslek odası"],
  ["chamberRules", "odanın web sitesi"],
  ["address", "adres"],
  ["returnAddress", "iade adresi"],
];
const DELIVERY: [keyof SiteData["delivery"], string][] = [
  ["carrier", "kargo firması"],
  ["returnCarrier", "iade kargo firması"],
  ["dispatch", "kargoya veriliş süresi"],
  ["standard", "standart teslim süresi"],
];
const FEES: [keyof SiteData["shipping"], string][] = [
  ["standard", "standart kargo (TL)"],
  ["freeFrom", "kaç TL'den sonra bedava"],
];

const DISCOUNT: [keyof SiteData["discount"], string][] = [
  ["from", "en az kaç üründe"],
  ["percent", "indirim (%), 0 yazarsan kapanır"],
];

export function Settings() {
  const site = useAdmin((s) => s.draft!.site);
  const patch = useAdmin((s) => s.patchSite);
  return (
    <div className="grid items-start gap-6 2xl:grid-cols-2">
      {/* two columns, each packed: a tall box leaves no hole next to it */}
      <div className="flex flex-col gap-6">
        <Box title="kargo ücretleri" hint="sepet ve ödeme bunu kullanır" color={pastel(1)}>
          <div className="grid gap-4 sm:grid-cols-3">
            {FEES.map(([k, label]) => (
              <Field
                key={k}
                label={label}
                inputMode="numeric"
                value={site.shipping[k]}
                onChange={(e) =>
                  patch({
                    shipping: {
                      ...site.shipping,
                      [k]: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                    },
                  })
                }
              />
            ))}
          </div>
        </Box>
        <Box
          title="kargo kutusu"
          hint="siparişlerde hazır gelir, orada değiştirilebilir"
          color={pastel(6)}
        >
          <ParcelFields value={site.parcel} onChange={(parcel) => patch({ parcel })} />
        </Box>
        <Box
          title="çoklu ürün indirimi"
          hint="değiştirirsen ana sayfadaki kayan yazıyı da güncelle"
          color={pastel(2)}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {DISCOUNT.map(([k, label]) => (
              <Field
                key={k}
                label={label}
                inputMode="numeric"
                value={site.discount[k]}
                onChange={(e) =>
                  patch({
                    discount: {
                      ...site.discount,
                      [k]: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                    },
                  })
                }
              />
            ))}
          </div>
        </Box>
        <Box title="teslimat" hint="yasal metinlerde geçer" color={pastel(3)}>
          <div className="grid gap-4 sm:grid-cols-2">
            {DELIVERY.map(([k, label]) => (
              <Field
                key={k}
                label={label}
                value={site.delivery[k]}
                onChange={(e) => patch({ delivery: { ...site.delivery, [k]: e.target.value } })}
              />
            ))}
          </div>
        </Box>
        <Box title="iletişim bağlantıları" color={pastel(4)}>
          {site.socials.map((s, i) => {
            const set = (v: { handle?: string; href?: string }) =>
              patch({ socials: site.socials.map((x, k) => (k === i ? { ...x, ...v } : x)) });
            return (
              <div key={s.label} className="grid items-start gap-3 sm:grid-cols-2">
                {s.label === "Mail" ? (
                  <Area
                    label="Mail (alt satıra geçebilirsin)"
                    rows={2}
                    value={s.handle}
                    onChange={(e) => set({ handle: e.target.value })}
                  />
                ) : (
                  <Field
                    label={s.label}
                    value={s.handle}
                    onChange={(e) => set({ handle: e.target.value })}
                  />
                )}
                <Field
                  label="bağlantı"
                  aria-label={`${s.label} bağlantısı`}
                  value={s.href}
                  onChange={(e) => set({ href: e.target.value })}
                />
              </div>
            );
          })}
        </Box>
      </div>
      <Box title="satıcı bilgileri" hint="sadece yasal sayfalarda görünür" color={pastel(5)}>
        <div className="grid gap-4 sm:grid-cols-2">
          {SELLER.map(([k, label]) => (
            <Field
              key={k}
              label={label}
              value={site.seller[k]}
              onChange={(e) => patch({ seller: { ...site.seller, [k]: e.target.value } })}
            />
          ))}
        </div>
      </Box>
    </div>
  );
}
