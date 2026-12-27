import { Suspense, ViewTransition } from "react";
import { Footer } from "@/components/layout/Footer";
import { InfoBar, InfoBarShell } from "@/components/layout/InfoBar";
import { ShopInfo } from "@/components/layout/ShopInfo";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { AccountModals } from "@/components/account/AccountModals";
import { CursorDot } from "@/components/ui/CursorDot";
import { VtOrigin } from "@/components/layout/VtOrigin";

import { getShop } from "@/lib/server/shop";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { site } = await getShop();
  const info = {
    shipping: site.shipping,
    discount: site.discount,
    deliveryTime: site.delivery.standard,
    shopier: site.socials.find((s) => s.label === "Shopier")?.href ?? "",
  };
  return (
    <ShopInfo info={info}>
      <div className="flex min-h-dvh flex-col">
        <Suspense fallback={<InfoBarShell />}>
          <InfoBar />
        </Suspense>
        <SiteHeader />
        <main className="flex-1">
          <ViewTransition>{children}</ViewTransition>
        </main>
        <Footer />
        <AccountModals />
        <CursorDot />
        <VtOrigin />
        <SmoothScroll />
      </div>
    </ShopInfo>
  );
}
