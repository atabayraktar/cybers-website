import type { Metadata } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import { themeScript } from "@/lib/theme/inline-script";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT", "WONK"],
  style: "normal",
  variable: "--font-display-face",
  display: "swap",
});
const sans = Geist({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans-face",
  display: "swap",
});
const mono = Geist_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono-face",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "cyber's atelier", template: "%s | cyber's atelier" },
  description: "ceramic.exe — unique pieces — handbuilt. Ata ve Ekin'in seramik atölyesi.",
  openGraph: { images: ["/opengraph-image"], locale: "tr_TR", type: "website" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="tr"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
