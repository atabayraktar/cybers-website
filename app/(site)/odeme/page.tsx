import { Checkout } from "@/components/checkout/Checkout";

export const metadata = {
  title: "ödeme",
  robots: { index: false },
  alternates: { canonical: "/odeme" },
  openGraph: { images: ["/opengraph-image"], url: "/odeme" },
};

export default function Page() {
  return (
    <div className="relative pt-12 max-lg:pt-0">
      <h1 className="sr-only">ödeme</h1>
      <Checkout />
    </div>
  );
}
