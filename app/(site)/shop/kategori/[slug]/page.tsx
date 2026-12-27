import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShopView } from "@/components/shop/ShopView";
import { api } from "@/lib/api";
import { categoryPath, categoryText, ldJson, listLd, share } from "@/lib/seo";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await api.getCategories()).map((c) => ({ slug: c.slug }));
}

const find = async ({ params }: Params) => {
  const { slug } = await params;
  return (await api.getCategories()).find((c) => c.slug === slug);
};

export async function generateMetadata(props: Params): Promise<Metadata> {
  const c = await find(props);
  if (!c) return {};
  const { title, description } = categoryText(c);
  const url = categoryPath(c);
  return {
    title,
    description: `${description} Çanakkale'de, cyber's atelier'de üretildi.`,
    alternates: { canonical: url },
    openGraph: share(url, { title, description, image: `kategori-${c.slug}` }),
  };
}

/** The shop with one category already picked, as a page of its own that search engines can list. */
export default async function Page(props: Params) {
  const [c, products, categories] = await Promise.all([
    find(props),
    api.getProducts(),
    api.getCategories(),
  ]);
  if (!c) notFound();
  const { title } = categoryText(c);
  const own = products.filter((p) => p.categoryId === c.id);
  return (
    <div className="lane-pad relative overflow-x-clip py-16 pt-20 max-lg:pt-6 land:pb-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ldJson(listLd(own, title, categoryPath(c)))}
      />
      <h1 className="sr-only">{title}</h1>
      <ShopView products={products} categories={categories} category={c.slug} />
    </div>
  );
}
