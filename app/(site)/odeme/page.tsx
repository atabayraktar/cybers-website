import { Burst } from "@/components/stickers/Burst";
import { Smiley } from "@/components/stickers/Smiley";
import { Scatter } from "@/components/stickers/Scatter";
import { Checkout } from "@/components/checkout/Checkout";
import { ScrambleText } from "@/components/ui/ScrambleText";

export const metadata = {
  title: "ödeme",
  robots: { index: false },
  alternates: { canonical: "/odeme" },
  openGraph: { images: ["/opengraph-image"], url: "/odeme" },
};

export default function Page() {
  return (
    <div className="relative overflow-hidden">
      <Scatter
        spots={[
          { s: Burst, at: "right-[6%] top-14", size: 90, angle: 8 },
          { s: Smiley, at: "right-[20%] top-20", size: 60, angle: 12, desktop: true },
        ]}
      />
      <h1 className="lane-pad relative pt-16 max-lg:pt-6 font-display text-[clamp(2.5rem,7vw,6rem)] leading-none">
        <ScrambleText text="ödeme" />
      </h1>
      <Checkout />
    </div>
  );
}
