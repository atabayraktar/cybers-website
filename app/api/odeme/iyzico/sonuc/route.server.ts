import { iyzicoEnabled, retrieveCheckoutForm } from "@/lib/payment/iyzico";

const BRANDS: Record<string, "visa" | "mastercard" | "troy" | "amex"> = {
  VISA: "visa",
  MASTER_CARD: "mastercard",
  TROY: "troy",
  AMERICAN_EXPRESS: "amex",
};

/** Asks iyzico how the payment behind a checkout-form token ended. */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token");
  if (!token || !iyzicoEnabled()) return Response.json({ ok: false }, { status: 400 });
  const r = await retrieveCheckoutForm(token);
  const ok = r.status === "success" && r.paymentStatus === "SUCCESS";
  return Response.json({
    ok,
    basketId: r.basketId,
    card:
      ok && r.lastFourDigits
        ? { brand: BRANDS[r.cardAssociation ?? ""] ?? "visa", last4: r.lastFourDigits }
        : undefined,
    message: ok ? undefined : (r.errorMessage ?? "Ödeme tamamlanmadı."),
  });
}
