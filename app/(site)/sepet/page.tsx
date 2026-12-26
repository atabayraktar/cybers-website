import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "sepet",
  robots: { index: false },
  alternates: { canonical: "/sepet" },
  openGraph: { images: ["/opengraph-image"], url: "/sepet" },
};

export default function Page() {
  return (
    <div className="lane-pad relative py-16 pt-24 max-lg:pt-6 max-lg:pb-10">
      <h1 className="sr-only">sepet</h1>
      <CartView />
    </div>
  );
}
