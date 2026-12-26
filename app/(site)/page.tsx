import type { Metadata } from "next";
import { About } from "@/components/home/About";
import { Events } from "@/components/home/Events";
import { Showcase } from "@/components/home/Showcase";
import { Contact } from "@/components/home/Contact";
import { Hero } from "@/components/home/Hero";
import { api } from "@/lib/api";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { images: ["/opengraph-image"], url: "/" },
};

export default async function Home() {
  const [content, products, events] = await Promise.all([
    api.getContent(),
    api.getProducts(),
    api.getEvents(),
  ]);
  const showcase = content.showcaseProductIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p) => !!p);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: "cyber's atelier",
            url: SITE_URL,
          }),
        }}
      />
      <Hero images={content.heroImages} />
      <Showcase products={showcase} />
      <About notes={content.aboutNotes} postcards={content.postcards} />
      <Events events={events} />
      <Contact />
    </>
  );
}
