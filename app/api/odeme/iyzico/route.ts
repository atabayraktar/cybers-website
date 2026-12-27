import { api } from "@/lib/api";
import { shippingFee, subtotal } from "@/lib/cart/calc";
import type { AddressInput } from "@/lib/checkout/validate";
import { iyzicoEnabled, initCheckoutForm, price } from "@/lib/payment/iyzico";

type Body = { ids: string[]; address: AddressInput; basketId: string };

/**
 * Starts an iyzico Checkout Form for the cart. Prices are taken from the catalogue here, never
 * from the client. Returns iyzico's form script, or { mode: "demo" } when no keys are configured.
 */
export async function POST(req: Request) {
  if (!iyzicoEnabled())
    return Response.json(
      process.env.NODE_ENV === "development"
        ? { mode: "demo" }
        : { mode: "error", message: "Online ödeme henüz açık değil." },
    );
  const b = (await req.json()) as Body;
  const all = await api.getProducts();
  const items = b.ids
    .map((id) => all.find((p) => p.id === id))
    .filter((p) => !!p && p.stock > 0) as typeof all;
  if (!items.length || items.length !== b.ids.length)
    return Response.json({ mode: "error", message: "Sepetteki bir ürün artık satışta değil." });
  const sub = subtotal(items.map((p) => p.price));
  const fee = shippingFee(sub);
  const a = b.address;
  const [name, ...rest] = a.fullName.trim().split(/\s+/);
  const place = `${a.line}, ${a.district}`;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "127.0.0.1";
  const address = {
    contactName: a.fullName,
    city: a.city,
    country: "Turkey",
    address: place,
  };
  const r = await initCheckoutForm({
    conversationId: b.basketId,
    basketId: b.basketId,
    price: price(sub + fee),
    callbackUrl: `${new URL(req.url).origin}/api/odeme/iyzico/callback`,
    buyer: {
      id: a.email || b.basketId,
      name,
      surname: rest.join(" ") || name,
      email: a.email,
      gsmNumber: a.phone,
      // TC kimlik no is not collected; iyzico accepts this placeholder when the shop does not ask for it
      identityNumber: "11111111111",
      registrationAddress: place,
      city: a.city,
      country: "Turkey",
      ip,
    },
    address,
    basketItems: [
      ...items.map((p) => ({
        id: p.id,
        name: p.name,
        category1: "Seramik",
        itemType: "PHYSICAL" as const,
        price: price(p.price),
      })),
      ...(fee > 0
        ? [
            {
              id: "kargo",
              name: "Kargo",
              category1: "Kargo",
              itemType: "VIRTUAL" as const,
              price: price(fee),
            },
          ]
        : []),
    ],
  });
  if (r.status !== "success" || !r.checkoutFormContent)
    return Response.json({ mode: "error", message: r.errorMessage ?? "Ödeme formu açılamadı." });
  return Response.json({ mode: "iyzico", content: r.checkoutFormContent });
}
