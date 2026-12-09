import { Thanks } from "@/components/checkout/Thanks";

export const metadata = {
  title: "Teşekkürler",
  robots: { index: false },
  alternates: { canonical: "/odeme/tamamlandi" },
  openGraph: { images: ["/opengraph-image"], url: "/odeme/tamamlandi" },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ siparis?: string }>;
}) {
  const { siparis } = await searchParams;
  return <Thanks orderId={siparis} />;
}
