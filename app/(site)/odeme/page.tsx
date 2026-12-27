import { Checkout } from "@/components/checkout/Checkout";
import { ShopierHandoff } from "@/components/checkout/ShopierHandoff";
import { share } from "@/lib/seo";

const OPEN = process.env.NEXT_PUBLIC_ORDERS_OPEN === "1" || process.env.NODE_ENV === "development";

export const metadata = {
  title: "ödeme",
  robots: { index: false },
  alternates: { canonical: "/odeme" },
  openGraph: share("/odeme"),
};

export default function Page() {
  return (
    <div className="relative pt-12 max-lg:pt-0">
      <h1 className="sr-only">ödeme</h1>
      {OPEN ? <Checkout /> : <ShopierHandoff />}
    </div>
  );
}
