import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { Burst } from "@/components/stickers/Burst";
import { CatPaw } from "@/components/stickers/CatPaw";
import { Scatter } from "@/components/stickers/Scatter";
import { Star } from "@/components/stickers/Star";
import { Button } from "@/components/ui/Button";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { Tilt } from "@/components/ui/Tilt";
import type { Product } from "@/lib/api/types";
import { formatTL } from "@/lib/cart/calc";
import { hoverSlot, productSlot, SLOT } from "@/lib/theme/slots";

export function Showcase({ products }: { products: Product[] }) {
  return (
    <section
      id="vitrin"
      data-section="vitrin"
      data-surface-on="var(--c-showcase-on)"
      className="lane-pad relative flex flex-col gap-8 bg-showcase py-20 text-showcase-on"
    >
      <Scatter
        surface={SLOT.showcase}
        spots={[
          { s: Burst, at: "right-[8%] top-28", size: 90, angle: 9 },
          { s: CatPaw, at: "right-[22%] top-24", size: 60, angle: 14, desktop: true },
        ]}
      />
      <div className="relative z-10 flex flex-wrap items-center gap-4">
        <h2 className="font-display text-[clamp(2.5rem,8vw,7rem)] leading-none">
          <ScrambleText text="vitrin" trigger="inView" />
        </h2>
        <Star size={80} angle={3} />
      </div>
      <ul className="relative z-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {products.map((p) => {
          const slot = productSlot(p.id);
          const style = {
            "--rest": `var(--c-${slot})`,
            "--hover": `var(--c-${hoverSlot(slot, [SLOT.showcase])})`,
            "--on": `var(--c-${slot}-on)`,
          } as React.CSSProperties;
          return (
            <li key={p.id}>
              <Tilt>
                <Link
                  href={`/shop/${p.slug}`}
                  style={style}
                  className="block rounded-(--r) bg-(--rest) text-(--on) transition-[background-color,scale] duration-200 hover:bg-(--hover) active:scale-[0.97]"
                >
                  <ViewTransition name={`product-${p.id}`} share="morph" default="none">
                    <div className="relative aspect-[4/5]" data-vt>
                      <div
                        data-tilt-target
                        className={`absolute will-change-transform ${p.images[0].transparent ? "inset-0" : "inset-[7%] overflow-hidden rounded-(--r) shadow-[0_6px_0_rgb(0_0_0/0.12)]"}`}
                      >
                        <Image
                          src={p.images[0].src}
                          alt={p.images[0].alt}
                          fill
                          sizes="(min-width:1024px) 22vw, 46vw"
                          className={
                            p.images[0].transparent ? "object-contain p-[12%]" : "object-cover"
                          }
                        />
                      </div>
                    </div>
                  </ViewTransition>
                  <p className="flex justify-between gap-2 p-3 font-mono text-sm">
                    <span className="truncate">{p.name}</span>
                    <span>
                      <ScrambleText text={formatTL(p.price)} trigger="inView" />
                    </span>
                  </p>
                </Link>
              </Tilt>
            </li>
          );
        })}
      </ul>
      <Button label="Tümünü gör" href="/shop" pastel={2} className="relative z-10 self-start" />
    </section>
  );
}
