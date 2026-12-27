import { Checkout } from "@/components/checkout/Checkout";
import { share } from "@/lib/seo";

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
      <Checkout />
    </div>
  );
}
