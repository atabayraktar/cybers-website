import { Suspense } from "react";
import { ThanksFromUrl } from "@/components/checkout/ThanksFromUrl";

export const metadata = {
  title: "teşekkürler",
  robots: { index: false },
  alternates: { canonical: "/odeme/tamamlandi" },
  openGraph: { images: ["/opengraph-image"], url: "/odeme/tamamlandi" },
};

export default function Page() {
  return (
    <Suspense>
      <ThanksFromUrl />
    </Suspense>
  );
}
