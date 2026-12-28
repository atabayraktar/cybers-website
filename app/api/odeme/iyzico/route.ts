import { iyzicoEnabled, initCheckoutForm, price } from "@/lib/payment/iyzico";
import { Problem, userOf } from "@/lib/server/account";
import { checkPlace } from "@/lib/server/cargo";
import { cloudflare } from "@/lib/server/env";
import { json, readSession, sameSite } from "@/lib/server/http";
import { placeOrder, release } from "@/lib/server/orders";

const problem = (message: string) => json({ mode: "error", message });

/**
 * Holds the pieces, writes the order and starts an iyzico Checkout Form for it. Prices come from the
 * database, never from the client. In development without keys: { mode: "demo" }.
 */
export async function POST(req: Request) {
  const demo = !iyzicoEnabled() && process.env.NODE_ENV === "development";
  if (!demo && (!iyzicoEnabled() || process.env.NEXT_PUBLIC_ORDERS_OPEN !== "1"))
    return problem("Online ödeme henüz açık değil.");
  if (!sameSite(req)) return problem("Bu istek siteden gelmedi.");
  const { env } = await cloudflare();
  const ip = req.headers.get("cf-connecting-ip") ?? "127.0.0.1";
  if (!(await env.AUTH_LIMIT.limit({ key: `odeme:${ip}` })).success)
    return problem("Çok hızlı denedin. Bir dakika sonra tekrar dene.");
  try {
    const user = await userOf(env, await readSession());
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown> | null;
    const address = await checkPlace(env, body?.address);
    const o = await placeOrder(env, user?.id ?? null, { ...body, address });
    if (demo) return json({ mode: "demo", order: o.id });

    const a = o.address;
    const [name, ...rest] = a.fullName.split(/\s+/);
    const place = `${a.line}, ${a.district}`;
    const fee = o.shipping.price;
    const r = await initCheckoutForm({
      conversationId: o.id,
      basketId: o.id,
      price: price(o.total + o.discount),
      paidPrice: price(o.total),
      callbackUrl: `${new URL(req.url).origin}/api/odeme/iyzico/callback`,
      buyer: {
        id: user?.id ?? o.id,
        name,
        surname: rest.join(" ") || name,
        email: a.email!,
        gsmNumber: a.phone,
        // TC kimlik no is not collected; iyzico accepts this placeholder when the shop does not ask for it
        identityNumber: "11111111111",
        registrationAddress: place,
        city: a.city,
        country: "Turkey",
        ip,
      },
      address: { contactName: a.fullName, city: a.city, country: "Turkey", address: place },
      basketItems: [
        ...o.items.map((p) => ({
          id: p.productId,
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
    }).catch(() => null);
    if (r?.status === "success" && r.checkoutFormContent)
      return json({ mode: "iyzico", content: r.checkoutFormContent });
    await release(env, o.id);
    return problem(r?.errorMessage ?? "Ödeme formu açılamadı. Biraz sonra tekrar dene.");
  } catch (e) {
    if (e instanceof Problem) return problem(e.message);
    console.error("checkout failed", e);
    return problem("Bir şey ters gitti. Biraz sonra tekrar dene.");
  }
}
