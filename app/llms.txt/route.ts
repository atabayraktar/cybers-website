import { formatTL } from "@/lib/cart/calc";
import { eventWhen } from "@/lib/events/sort";
import { categoryPath, categoryText, HOME_DESCRIPTION, plainName } from "@/lib/seo";
import { getShop, sorted } from "@/lib/server/shop";
import { LEGAL, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/** Plain summary of the shop for AI assistants (llmstxt.org): who, what, how it works, every product. */
export async function GET() {
  const shop = await getShop();
  const { products, events, site } = shop;
  const categories = sorted(shop);
  const link = (name: string, path: string, note?: string) =>
    `- [${name}](${path.startsWith("http") ? path : SITE_URL + path})${note ? `: ${note}` : ""}`;
  const text = [
    "# cyber's atelier",
    `> ${HOME_DESCRIPTION}`,
    site.about.text,
    [
      "- Her ürün el yapımıdır ve her üründen sadece bir adet vardır.",
      "- Fiyatlar Türk lirasıdır.",
      `- Türkiye içine gönderim yapılır. ${formatTL(site.shipping.freeFrom)} ve üzeri alışverişte kargo ücretsizdir.`,
      ...(site.discount.percent
        ? [`- ${site.discount.from} ve üzeri üründe %${site.discount.percent} indirim vardır.`]
        : []),
      "- Teslimden itibaren 14 gün içinde cayma hakkı vardır.",
    ].join("\n"),
    "## Sayfalar",
    [
      link("Ana sayfa", "/", "atölye, etkinlikler, iletişim"),
      link("Shop", "/shop", `${products.length} ürün`),
      ...categories.map((c) =>
        link(categoryText(c).title, categoryPath(c), categoryText(c).description),
      ),
    ].join("\n"),
    "## Etkinlikler",
    events
      .map((e) =>
        link(
          e.title,
          "/#etkinlikler",
          `${eventWhen(e)} ${e.date.slice(0, 4)}, ${e.location}, Çanakkale. ${e.description}`,
        ),
      )
      .join("\n"),
    ...categories.flatMap((c) => [
      `## ${categoryText(c).title}`,
      products
        .filter((p) => p.categoryId === c.id)
        .map((p) =>
          link(
            plainName(p),
            `/shop/${p.slug}`,
            `${p.stock > 0 ? formatTL(p.price) : "tükendi"}. ${p.sizeText}`,
          ),
        )
        .join("\n"),
    ]),
    "## İletişim",
    site.socials.map((s) => link(s.label, s.href, s.handle.replace("\n", ""))).join("\n"),
    "## Optional",
    LEGAL.map((l) => link(l.label, l.href)).join("\n"),
  ].join("\n\n");
  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
