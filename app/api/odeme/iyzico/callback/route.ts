import { revalidatePath } from "next/cache";
import type { SavedCard } from "@/lib/api/types";
import { iyzicoEnabled, retrieveCheckoutForm } from "@/lib/payment/iyzico";
import { cloudflare } from "@/lib/server/env";
import { settlePayment } from "@/lib/server/orderMails";

const BRANDS: Record<string, SavedCard["brand"]> = {
  VISA: "visa",
  MASTER_CARD: "mastercard",
  TROY: "troy",
  AMERICAN_EXPRESS: "amex",
};

/**
 * iyzico sends the shopper here with a form token when they are done. Nothing in this request is
 * trusted: the token is only used to ask iyzico itself how the payment ended.
 */
export async function POST(req: Request) {
  const to = new URL("/odeme/tamamlandi", req.url);
  const token = String((await req.formData().catch(() => null))?.get("token") ?? "");
  try {
    if (!token || !iyzicoEnabled()) throw new Error("no token");
    const r = await retrieveCheckoutForm(token);
    if (r.status !== "success" || !r.basketId) throw new Error(r.errorMessage ?? "no result");
    to.searchParams.set("siparis", r.basketId);
    if (r.paymentStatus === "SUCCESS" && r.paymentId) {
      const { env } = await cloudflare();
      const result = await settlePayment(env, r.basketId, {
        paymentId: r.paymentId,
        amount: Number(r.paidPrice),
        card: r.lastFourDigits
          ? { brand: BRANDS[r.cardAssociation ?? ""] ?? "visa", last4: r.lastFourDigits }
          : undefined,
      });
      // the pages show the piece as sold
      if (result === "new") revalidatePath("/", "layout");
    } else to.searchParams.set("hata", "1");
  } catch (e) {
    console.error("payment result failed", e);
    to.searchParams.set("hata", "1");
  }
  return Response.redirect(to, 303);
}
