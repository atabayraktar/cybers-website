import { createHmac, randomBytes } from "node:crypto";

/**
 * iyzico Checkout Form, called over REST (no SDK) from route handlers only.
 * Keys come from the environment; without them the checkout runs in demo mode.
 *   IYZICO_API_KEY, IYZICO_SECRET_KEY, IYZICO_BASE_URL (default: sandbox)
 * Card data never touches this app: iyzico's own form collects it.
 */
const BASE = process.env.IYZICO_BASE_URL ?? "https://sandbox-api.iyzipay.com";
const KEY = process.env.IYZICO_API_KEY;
const SECRET = process.env.IYZICO_SECRET_KEY;

export const iyzicoEnabled = () => !!(KEY && SECRET);

/** iyzico prices are decimal strings; whole numbers get ".0" like the official client. */
export const price = (n: number) => (Number.isInteger(n) ? `${n}.0` : String(+n.toFixed(2)));

async function call<T>(path: string, body: Record<string, unknown>): Promise<T> {
  const json = JSON.stringify(body);
  const rnd = randomBytes(6).toString("hex");
  // IYZWSv2: HMAC-SHA256(hex) over random + uri path + body, wrapped in base64
  const signature = createHmac("sha256", SECRET!)
    .update(rnd + path + json)
    .digest("hex");
  const auth = Buffer.from(`apiKey:${KEY}&randomKey:${rnd}&signature:${signature}`).toString(
    "base64",
  );
  const res = await fetch(BASE + path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `IYZWSv2 ${auth}`,
      "x-iyzi-rnd": rnd,
    },
    body: json,
    cache: "no-store",
  });
  return (await res.json()) as T;
}

type Result = { status: "success" | "failure"; errorCode?: string; errorMessage?: string };

export type BasketItem = {
  id: string;
  name: string;
  category1: string;
  itemType: "PHYSICAL" | "VIRTUAL";
  price: string;
};
type Address = { contactName: string; city: string; country: string; address: string };

export type InitRequest = {
  conversationId: string;
  basketId: string;
  /** Sum of the basket items. */
  price: string;
  /** What the buyer pays: `price` less the discount. */
  paidPrice: string;
  callbackUrl: string;
  buyer: {
    id: string;
    name: string;
    surname: string;
    email: string;
    gsmNumber: string;
    identityNumber: string;
    registrationAddress: string;
    city: string;
    country: string;
    ip: string;
  };
  address: Address;
  basketItems: BasketItem[];
};

export function initCheckoutForm(r: InitRequest) {
  return call<Result & { token?: string; checkoutFormContent?: string; paymentPageUrl?: string }>(
    "/payment/iyzipos/checkoutform/initialize/auth/ecom",
    {
      locale: "tr",
      conversationId: r.conversationId,
      price: r.price,
      paidPrice: r.paidPrice,
      currency: "TRY",
      basketId: r.basketId,
      paymentGroup: "PRODUCT",
      callbackUrl: r.callbackUrl,
      enabledInstallments: [1],
      buyer: r.buyer,
      shippingAddress: r.address,
      billingAddress: r.address,
      basketItems: r.basketItems,
    },
  );
}

export function retrieveCheckoutForm(token: string) {
  return call<
    Result & {
      paymentStatus?: string;
      paymentId?: string;
      basketId?: string;
      lastFourDigits?: string;
      cardAssociation?: string;
      paidPrice?: number;
    }
  >("/payment/iyzipos/checkoutform/auth/ecom/detail", { locale: "tr", token });
}
