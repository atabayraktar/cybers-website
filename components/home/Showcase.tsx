import { ViewTransition } from "react";
import { ProductLink } from "@/components/product/ProductLink";
import { ProductPhoto } from "@/components/product/ProductPhoto";
import { Scatter } from "@/components/stickers/Scatter";
import { Button } from "@/components/ui/Button";
import { Tilt } from "@/components/ui/Tilt";
import type { Product } from "@/lib/api/types";
import { CardMeta } from "@/components/shop/CardMeta";
import { cardColors } from "@/lib/theme/ground";
import { SLOT } from "@/lib/theme/slots";

export function Showcase({ products }: { products: Product[] }) {
  return (
    <section
      id="vitrin"
      data-section="vitrin"
      data-surface-on="var(--c-showcase-on)"
      className="lane-pad relative flex flex-col gap-8 bg-showcase py-20 land:gap-5 land:py-10 text-showcase-on"
    >
      <Scatter
        spots={[
          { s: "plant-vase", at: "right-[8%] top-28", size: 90, angle: 9 },
          { s: "flower-mug", at: "right-[22%] top-24", size: 60, angle: 14, desktop: true },
        ]}
      />
      {/* section titles live in the header menu only; these stay for screen readers */}
      <h2 className="sr-only">vitrin</h2>
      <ul className="relative z-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-5">
        {products.map((p) => {
          const cover = p.images[0];
          return (
            <li key={p.id}>
              <Tilt>
                <ProductLink
                  href={`/shop/${p.slug}`}
                  imageSrc={p.images[0].src}
                  style={cardColors(p, undefined, [SLOT.showcase])}
                  className="block rounded-(--r) bg-(--rest) text-(--on) transition-[background-color,color,scale] duration-200 hover:bg-(--hover) hover:text-(--hover-on) active:scale-[0.97]"
                >
                  <ViewTransition name={`product-${p.id}`} share="morph" default="none">
                    <div
                      className="relative aspect-[4/5] max-sm:aspect-[10/11] land:aspect-square"
                      data-vt
                    >
                      <div
                        data-tilt-target
                        className={`absolute will-change-transform ${cover.transparent || cover.bg ? "inset-0" : "inset-[7%] overflow-hidden rounded-(--r) shadow-[0_6px_0_rgb(0_0_0/0.12)]"}`}
                      >
                        <ProductPhoto
                          image={cover}
                          sizes="(min-width:1024px) 22vw, 46vw"
                          cutout="object-contain p-[12%]"
                        />
                      </div>
                    </div>
                  </ViewTransition>
                  <CardMeta name={p.name} price={p.price} />
                </ProductLink>
              </Tilt>
            </li>
          );
        })}
      </ul>
      <Button label="Tümünü gör" href="/shop" pastel={2} className="relative z-10 self-start" />
    </section>
  );
}
