"use client";

/** Online builds only: scripts/build-images.mjs writes every picture in these widths into /_i. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!src.startsWith("/") || src.endsWith(".svg")) return src;
  // added in the panel, stored in every width by lib/server/photos.ts
  if (src.startsWith("/foto/")) return src.replace(/\.webp$/, `-${width}.webp`);
  return `/_i${src.replace(/\.\w+$/, "")}-${width}.webp`;
}
