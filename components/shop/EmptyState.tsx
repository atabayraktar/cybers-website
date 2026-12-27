import { Sticker } from "@/components/stickers/Sticker";
import { Scatter } from "@/components/stickers/Scatter";

export function EmptyState({ text }: { text: string }) {
  return (
    <div className="relative col-span-full flex min-h-72 flex-col items-center justify-center gap-4 py-16 text-center">
      <Scatter
        spots={[
          { s: "striped-vase", at: "left-[8%] top-4", size: 72, angle: 3 },
          { s: "bowl", at: "right-[10%] top-8", size: 80, angle: 9 },
          { s: "candle", at: "bottom-4 left-[20%]", size: 60, angle: 12, desktop: true },
          { s: "wand", at: "bottom-6 right-[22%]", size: 64, angle: 6, desktop: true },
        ]}
      />
      <Sticker name="wizard-cat" size={96} angle={3} />
      <p className="relative font-mono text-sm">{text}</p>
    </div>
  );
}
