import type { Metadata } from "next";
import { Star } from "@/components/stickers/Star";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { Scatter } from "@/components/stickers/Scatter";
import { CartView } from "@/components/cart/CartView";
import { ScrambleText } from "@/components/ui/ScrambleText";

export const metadata: Metadata = {
  title: "sepet",
  robots: { index: false },
  alternates: { canonical: "/sepet" },
  openGraph: { images: ["/opengraph-image"], url: "/sepet" },
};

export default function Page() {
  return (
    <div className="lane-pad relative overflow-hidden py-16 pt-24 max-lg:pt-6 max-lg:pb-10">
      <Scatter
        spots={[
          { s: Star, at: "right-[6%] top-20", size: 90, angle: 6 },
          { s: PixelHeart, at: "right-[20%] top-28", size: 60, angle: 1, desktop: true },
        ]}
      />
      <h1 className="relative mb-8 font-display land:mb-4 text-[clamp(2.5rem,7vw,6rem)] leading-none">
        <ScrambleText text="sepet" />
      </h1>
      <CartView />
    </div>
  );
}
