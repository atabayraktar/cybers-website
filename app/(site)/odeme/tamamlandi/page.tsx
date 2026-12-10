import { Thanks } from "@/components/checkout/Thanks";

export const metadata = {
  title: "teşekkürler",
  robots: { index: false },
  alternates: { canonical: "/odeme/tamamlandi" },
  openGraph: { images: ["/opengraph-image"], url: "/odeme/tamamlandi" },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ siparis?: string; odeme?: string }>;
}) {
  const { siparis, odeme } = await searchParams;
  return <Thanks orderId={siparis} paymentToken={odeme} />;
}
