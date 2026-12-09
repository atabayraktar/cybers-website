import { Suspense, ViewTransition } from "react";
import { Footer } from "@/components/layout/Footer";
import { InfoBar, InfoBarShell } from "@/components/layout/InfoBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { AccountModals } from "@/components/account/AccountModals";
import { CursorDot } from "@/components/ui/CursorDot";
import { VtOrigin } from "@/components/layout/VtOrigin";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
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
  );
}
