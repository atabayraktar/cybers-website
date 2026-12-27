import Image from "next/image";

/**
 * Drawn portraits of the atelier (public/about). The white die-cut outline is baked into the files:
 * as stacked CSS drop-shadows it made the page too expensive to repaint. Only the soft shadow is a
 * filter (.cutout).
 */
const PORTRAITS = {
  ata: { name: "Ata", width: 722, height: 900, sizes: "(min-width: 1024px) 28vw, 47vw" },
  ekin: { name: "Ekin", width: 719, height: 900, sizes: "(min-width: 1024px) 28vw, 47vw" },
  edi: { name: "Edi", width: 640, height: 378, sizes: "(min-width: 1024px) 18vw, 32vw" },
  budu: { name: "Büdü", width: 542, height: 640, sizes: "(min-width: 1024px) 13vw, 23vw" },
  minike: { name: "Minike", width: 525, height: 640, sizes: "(min-width: 1024px) 13vw, 23vw" },
} as const;

export function Cutout({ who }: { who: keyof typeof PORTRAITS }) {
  const { name, ...size } = PORTRAITS[who];
  return <Image src={`/about/${who}.webp`} alt={name} {...size} className="cutout h-auto w-full" />;
}
