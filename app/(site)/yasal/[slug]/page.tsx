import { notFound } from "next/navigation";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { getLegalDoc, legalDocs } from "@/lib/legal/docs";
import { share } from "@/lib/seo";
import { getShop } from "@/lib/server/shop";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = async () =>
  legalDocs((await getShop()).site).map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const doc = getLegalDoc(slug, (await getShop()).site);
  return {
    title: doc?.title,
    description: `${doc?.title}: cyber's atelier internet satışları için.`,
    alternates: { canonical: `/yasal/${slug}` },
    openGraph: share(`/yasal/${slug}`, { title: doc?.title }),
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const doc = getLegalDoc(slug, (await getShop()).site);
  if (!doc) notFound();
  return (
    <div className="lane-pad py-16 max-lg:pt-6">
      <h1 className="mb-10 font-display text-[clamp(2rem,5vw,4.5rem)] leading-none">
        <ScrambleText text={doc.title} />
      </h1>
      <LegalDocument doc={doc} as="h2" />
    </div>
  );
}
