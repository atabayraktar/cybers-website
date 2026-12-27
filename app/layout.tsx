import type { Metadata, Viewport } from "next";
import { Corben, Fraunces, Geist, Geist_Mono } from "next/font/google";
import { BRAND, HOME_DESCRIPTION, HOME_TITLE, share } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { PAGE_BG } from "@/lib/theme/palette";
import { themeScript } from "@/lib/theme/inline-script";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin", "latin-ext"],
  axes: ["SOFT", "WONK"],
  style: "normal",
  variable: "--font-display-face",
  display: "swap",
});
/** Product names: the closest free match to the logo's lettering that has every Turkish letter. */
const name = Corben({
  weight: "700",
  subsets: ["latin", "latin-ext"],
  variable: "--font-name-face",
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
  title: { default: HOME_TITLE, template: `%s | ${BRAND}` },
  description: HOME_DESCRIPTION,
  applicationName: BRAND,
  openGraph: share("/"),
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  // phone numbers and order codes stay plain text
  formatDetection: { telephone: false, address: false, email: false },
};
export const viewport: Viewport = { themeColor: PAGE_BG };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="tr"
      className={`${display.variable} ${name.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
