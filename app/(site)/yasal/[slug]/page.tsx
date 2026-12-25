import { notFound } from "next/navigation";
import { LegalDocument } from "@/components/legal/LegalDocument";
import { ScrambleText } from "@/components/ui/ScrambleText";
import { getLegalDoc, legalDocs } from "@/lib/api/mock/legal";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => legalDocs.map((d) => ({ slug: d.slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const doc = getLegalDoc(slug);
  return {
    title: doc?.title,
    alternates: { canonical: `/yasal/${slug}` },
    openGraph: { images: ["/opengraph-image"], url: `/yasal/${slug}` },
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const doc = getLegalDoc(slug);
  if (!doc) notFound();
  return (
    <div className="lane-pad py-16 max-lg:pt-6">
      <h1 className="mb-10 font-display text-[clamp(2rem,5vw,4.5rem)] leading-none">
        <ScrambleText text={doc.title} />
      </h1>
      <LegalDocument doc={doc} />
    </div>
  );
}
