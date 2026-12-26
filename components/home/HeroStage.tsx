"use client";
import dynamic from "next/dynamic";
import { HeroLogoFlip } from "./HeroLogoFlip";

const AsciiScene = dynamic(() => import("./AsciiScene"), { ssr: false });
const MouseTrail = dynamic(() => import("./MouseTrail"), { ssr: false });

type Img = { src: string; alt: string };

/** Hero layers back to front: ASCII canvas, logo, trail, negative ASCII overlay, negative-logo trail. */
export function HeroStage({ images }: { images: Img[] }) {
  return (
    <>
      <AsciiScene />
      <HeroLogoFlip />
      <MouseTrail images={images} />
    </>
  );
}
