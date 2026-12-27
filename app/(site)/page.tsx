import type { Metadata } from "next";
import { About } from "@/components/home/About";
import { Events } from "@/components/home/Events";
import { Showcase } from "@/components/home/Showcase";
import { Contact } from "@/components/home/Contact";
import { Hero } from "@/components/home/Hero";
import { homeLd, ldJson, share } from "@/lib/seo";
import { getShop } from "@/lib/server/shop";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: share("/"),
};

export default async function Home() {
  const { products, events, site } = await getShop();
  const showcase = site.showcaseIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p) => !!p);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldJson(homeLd(events, site))} />
      <Hero images={site.heroImages} />
      <Showcase products={showcase} />
      <About about={site.about} postcards={site.postcards} />
      <Events events={events} none={site.texts.noEvents} />
      <Contact socials={site.socials} />
    </>
  );
}
