import { Suspense } from "react";
import { ThanksFromUrl } from "@/components/checkout/ThanksFromUrl";
import { share } from "@/lib/seo";

export const metadata = {
  title: "teşekkürler",
  robots: { index: false },
  alternates: { canonical: "/odeme/tamamlandi" },
  openGraph: share("/odeme/tamamlandi"),
};

export default function Page() {
  return (
    <Suspense>
      <ThanksFromUrl />
    </Suspense>
  );
}
