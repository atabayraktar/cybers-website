import Image from "next/image";

/**
 * Drawn portraits of the atelier (public/about). The white die-cut outline is baked into the files:
 * as stacked CSS drop-shadows it made the page too expensive to repaint. Only the soft shadow is a
 * filter (.cutout). Browsers keep these files for 30 days: a new drawing needs a new file name.
 */
const PORTRAITS = {
  ata: {
    name: "Ata",
    file: "ata-2",
    width: 720,
    height: 900,
    sizes: "(min-width: 1024px) 28vw, 47vw",
  },
  ekin: {
    name: "Ekin",
    file: "ekin-2",
    width: 723,
    height: 900,
    sizes: "(min-width: 1024px) 28vw, 47vw",
  },
  edi: {
    name: "Edi",
    file: "edi",
    width: 640,
    height: 378,
    sizes: "(min-width: 1024px) 18vw, 32vw",
  },
  budu: {
    name: "Büdü",
    file: "budu",
    width: 542,
    height: 640,
    sizes: "(min-width: 1024px) 13vw, 23vw",
  },
  minike: {
    name: "Minike",
    file: "minike",
    width: 525,
    height: 640,
    sizes: "(min-width: 1024px) 13vw, 23vw",
  },
} as const;

export function Cutout({ who }: { who: keyof typeof PORTRAITS }) {
  const { name, file, ...size } = PORTRAITS[who];
  return (
    <Image src={`/about/${file}.webp`} alt={name} {...size} className="cutout h-auto w-full" />
  );
}
