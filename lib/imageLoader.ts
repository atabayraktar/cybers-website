"use client";

/** Static build only: scripts/build-images.mjs writes every picture in these widths into out/_i. */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  if (!src.startsWith("/") || src.endsWith(".svg")) return src;
  return `/_i${src.replace(/\.\w+$/, "")}-${width}.webp`;
}
