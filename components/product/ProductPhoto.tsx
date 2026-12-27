import Image, { type ImageProps } from "next/image";
import type { ProductImage } from "@/lib/api/types";

/**
 * Fills a box that has the photo's own backdrop colour (lib/theme/ground.ts): the square studio photo
 * sits in the middle and its edges melt into the box, so the backdrop seems to go on. Cut-outs and
 * photos without a known backdrop keep `cutout` / cover.
 */
export function ProductPhoto({
  image,
  cutout,
  ...rest
}: { image: ProductImage; cutout: string } & Omit<ImageProps, "src" | "alt" | "className">) {
  const props = { ...rest, src: image.src, fill: true };
  if (!image.bg)
    return (
      <Image {...props} alt={image.alt} className={image.transparent ? cutout : "object-cover"} />
    );
  return (
    <span className="absolute inset-x-0 top-1/2 block aspect-square -translate-y-1/2">
      <Image {...props} alt={image.alt} className="melt object-contain" />
    </span>
  );
}
