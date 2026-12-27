"use client";
import { useEffect, useState, type ComponentType } from "react";
import { HeroLogoFlip } from "./HeroLogoFlip";

type Img = { src: string; alt: string };
type Layers = { Scene: ComponentType; Trail: ComponentType<{ images: Img[] }> };

/**
 * Hero layers back to front: ASCII canvas, logo, trail, negative ASCII overlay, negative-logo trail.
 * The logo is there first; the scene and trail are fetched once the browser is idle. They are plain
 * imports put in state, not next/dynamic: a lazy component appears through Suspense, and React then
 * prepares a view transition of the whole page for it, which froze phones for a moment.
 */
export function HeroStage({ images }: { images: Img[] }) {
  const [layers, setLayers] = useState<Layers | null>(null);
  useEffect(() => {
    let gone = false;
    const load = () =>
      void Promise.all([import("./AsciiScene"), import("./MouseTrail")]).then(([a, t]) => {
        if (!gone) setLayers({ Scene: a.default, Trail: t.default });
      });
    const idle = "requestIdleCallback" in window;
    const id = idle ? requestIdleCallback(load, { timeout: 1500 }) : window.setTimeout(load, 300);
    return () => {
      gone = true;
      if (idle) cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, []);
  return (
    <>
      {layers && <layers.Scene />}
      <HeroLogoFlip />
      {layers && <layers.Trail images={images} />}
    </>
  );
}
