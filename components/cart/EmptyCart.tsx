import { Scatter } from "@/components/stickers/Scatter";
import { Star } from "@/components/stickers/Star";
import { CatPaw } from "@/components/stickers/CatPaw";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { Smiley } from "@/components/stickers/Smiley";
import { Button } from "@/components/ui/Button";

export function EmptyCart() {
  return (
    <div className="relative flex min-h-72 flex-col items-center justify-center gap-5 py-16 text-center">
      <Scatter
        spots={[
          { s: Star, at: "left-[10%] top-6", size: 70, angle: 4 },
          { s: PixelHeart, at: "right-[12%] top-10", size: 64, angle: 10 },
          { s: CatPaw, at: "bottom-6 right-[26%]", size: 56, angle: 14, desktop: true },
        ]}
      />
      <Smiley size={110} angle={5} />
      <p className="font-mono text-sm">sepetin boş.</p>
      <Button label="Shop'a dön" href="/shop" pastel={2} />
    </div>
  );
}
