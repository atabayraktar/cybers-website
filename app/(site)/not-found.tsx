import { Scatter } from "@/components/stickers/Scatter";
import { BrokenMug } from "@/components/ui/BrokenMug";
import { Button } from "@/components/ui/Button";
import { ScrambleText } from "@/components/ui/ScrambleText";

export const metadata = { title: "Sayfa bulunamadı", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="lane-pad relative flex flex-col items-start gap-8 overflow-hidden py-16 max-lg:pt-6">
      <Scatter
        spots={[
          { s: "amphora", at: "right-[6%] top-24", size: 120, angle: 5 },
          { s: "jam", at: "right-[24%] bottom-16", size: 96, angle: 13 },
          { s: "dog", at: "right-[4%] bottom-24", size: 72, angle: 2 },
          { s: "wizard-cat", at: "right-[30%] top-20", size: 64, angle: 9, desktop: true },
          { s: "spoon", at: "left-[40%] bottom-8", size: 60, angle: 7, desktop: true },
        ]}
      />
      <h1 className="font-display text-[clamp(2.5rem,7vw,6rem)] leading-none">
        <ScrambleText text="Bu sayfa fırında patladı" />
      </h1>
      <BrokenMug />
      <p className="font-mono text-sm">Aradığın sayfa bulunamadı. Parçaları kovalamayı dene.</p>
      <div className="flex flex-wrap gap-3">
        <Button label="Ana sayfa" href="/" />
        <Button label="Shop" href="/shop" variant="soft" pastel={3} />
      </div>
    </div>
  );
}
