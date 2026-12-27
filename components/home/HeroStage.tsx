"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { HeroLogoFlip } from "./HeroLogoFlip";

const AsciiScene = dynamic(() => import("./AsciiScene"), { ssr: false });
const MouseTrail = dynamic(() => import("./MouseTrail"), { ssr: false });

type Img = { src: string; alt: string };

/** Hero layers back to front: ASCII canvas, logo, trail, negative ASCII overlay, negative-logo trail. */
export function HeroStage({ images }: { images: Img[] }) {
  /* The logo is the first thing to see; the scene starts once the browser has caught its breath. */
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!window.requestIdleCallback) {
      const t = setTimeout(() => setReady(true), 300);
      return () => clearTimeout(t);
    }
    const id = requestIdleCallback(() => setReady(true), { timeout: 1500 });
    return () => cancelIdleCallback(id);
  }, []);
  return (
    <>
      {ready && <AsciiScene />}
      <HeroLogoFlip />
      {ready && <MouseTrail images={images} />}
    </>
  );
}
