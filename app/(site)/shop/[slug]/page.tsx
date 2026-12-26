import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Burst } from "@/components/stickers/Burst";
import { CatPaw } from "@/components/stickers/CatPaw";
import { PixelHeart } from "@/components/stickers/PixelHeart";
import { Scatter } from "@/components/stickers/Scatter";
import { AddToCart } from "@/components/product/AddToCart";
import { BottomBar } from "@/components/product/BottomBar";
import { MoreProducts } from "@/components/product/MoreProducts";
import { StockNote } from "@/components/product/StockNote";
import { DesktopImages, MobileGallery } from "@/components/product/ProductImages";
import { FavoriteButton } from "@/components/shop/FavoriteButton";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { api } from "@/lib/api";
import { formatTL } from "@/lib/cart/calc";
import { SITE_URL } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await api.getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const p = await api.getProduct((await params).slug);
  if (!p) return {};
  const url = `/shop/${p.slug}`;
  return {
    title: p.name.toLocaleLowerCase("tr"),
    description: `${p.name}: ${p.description}`,
    alternates: { canonical: url },
    openGraph: { images: ["/opengraph-image"], url },
  };
}

export default async function Page({ params }: Params) {
  const { slug } = await params;
  const [p, categories, all] = await Promise.all([
    api.getProduct(slug),
    api.getCategories(),
    api.getProducts(),
  ]);
  if (!p) notFound();
  const cat = categories.find((c) => c.id === p.categoryId);
  // the ones listed after this product, its own category first
  const at = all.findIndex((x) => x.id === p.id);
  const others = [...all.slice(at + 1), ...all.slice(0, at)].filter(
    (x) => x.published && x.stock > 0,
  );
  const more = [
    ...others.filter((x) => x.categoryId === p.categoryId),
    ...others.filter((x) => x.categoryId !== p.categoryId),
  ].slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.images.map((i) => new URL(i.src, SITE_URL).href),
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/shop/${p.slug}`,
      priceCurrency: "TRY",
      price: p.price,
      availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}`,
    },
  };
  return (
    <div className="lane-pad relative overflow-x-clip pb-10 pt-4 lg:pb-16 lg:pt-24">
      <Scatter
        spots={[
          { s: Burst, at: "right-[3%] top-20 lg:top-28", size: 84, angle: 7 },
          {
            s: PixelHeart,
            at: "right-[4%] bottom-40 lg:bottom-24",
            size: 64,
            angle: 12,
            desktop: true,
          },
          { s: CatPaw, at: "left-[2%] top-40 lg:hidden", size: 48, angle: 3 },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      {/* tablets and sideways phones: photo left (never taller than the screen), everything else right */}
      <div className="sm:max-lg:grid sm:max-lg:grid-cols-[min(50%,64dvh)_minmax(0,1fr)] tall:grid-cols-[55%_minmax(0,1fr)]! sm:max-lg:items-start sm:max-lg:gap-8">
        <MobileGallery product={p} />
        {/* like nightkidz: the side columns are viewport-tall sticky boxes with their content centred, so only the middle image column scrolls */}
        <div className="grid gap-6 pt-6 sm:max-lg:pt-0 lg:gap-8 lg:grid-cols-[1fr_1.3fr_1fr] lg:items-start lg:gap-10">
          <section className="flex flex-col gap-4 land:gap-2.5 tall:gap-6 lg:sticky lg:top-(--infobar-h) lg:h-[calc(100dvh-var(--infobar-h))] lg:justify-center">
            <nav aria-label="Konum" className="font-mono text-xs">
              <Link href="/shop" className="underline-offset-4 hover:underline">
                shop
              </Link>{" "}
              /{" "}
              {cat && (
                <Link
                  href={`/shop?kategori=${cat.slug}`}
                  className="underline-offset-4 hover:underline"
                >
                  {cat.name.toLowerCase()}
                </Link>
              )}
            </nav>
            <h1 className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-none">
              <ScrambleText text={p.name} />
            </h1>
            <p className="font-mono text-sm">
              <ScrambleText text={p.sizeText} trigger="inView" />
            </p>
            <p className="max-w-prose font-mono text-sm tall:text-base tall:leading-relaxed">
              {p.description}
            </p>
          </section>
          <DesktopImages product={p} />
          <section className="flex flex-col gap-4 land:gap-2.5 tall:gap-6 lg:sticky lg:top-(--infobar-h) lg:h-[calc(100dvh-var(--infobar-h))] lg:justify-center">
            <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
              <div>
                <p className="font-mono text-3xl whitespace-nowrap font-medium max-sm:text-2xl tall:text-4xl">
                  <ScrambleText
                    text={p.stock === 0 ? "tükendi" : formatTL(p.price)}
                    trigger="inView"
                  />
                </p>
                <p className="font-mono text-xs">KDV dahil</p>
              </div>
              <StockNote stock={p.stock} />
            </div>
            <div className="flex items-center gap-2">
              <div className="hidden flex-1 sm:block">
                <AddToCart product={p} />
              </div>
              <FavoriteButton
                id={p.id}
                name={p.name}
                className="border-2 border-ink max-lg:hidden"
              />
            </div>
          </section>
        </div>
      </div>
      <MoreProducts products={more} />
      <BottomBar product={p} />
    </div>
  );
}
