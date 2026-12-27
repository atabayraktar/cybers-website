import { Sticker } from "@/components/stickers/Sticker";
import { Scatter } from "@/components/stickers/Scatter";
import { Button } from "@/components/ui/Button";

export function EmptyCart() {
  return (
    <div className="relative flex min-h-72 flex-col items-center justify-center gap-5 py-16 text-center">
      <Scatter
        spots={[
          { s: "tote", at: "left-[10%] top-6", size: 70, angle: 4 },
          { s: "heart", at: "right-[12%] top-10", size: 64, angle: 10 },
          { s: "fish-bag", at: "bottom-6 right-[26%]", size: 56, angle: 14, desktop: true },
        ]}
      />
      <Sticker name="shopping-bag" size={110} angle={5} />
      <p className="font-mono text-sm">sepetin boş.</p>
      <Button label="Shop'a dön" href="/shop" pastel={2} />
    </div>
  );
}
