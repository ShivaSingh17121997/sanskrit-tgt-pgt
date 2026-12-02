import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Devanagari, Tiro_Devanagari_Sanskrit } from "next/font/google";
import Nav from "@/components/Nav";
import { SITE_DESCRIPTION, SITE_KEYWORDS, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Questions and verses: Tiro Devanagari Sanskrit (OFL; Vedic signs, Sanskrit conjuncts). Interface: Noto Sans Devanagari.
const skt = Tiro_Devanagari_Sanskrit({ variable: "--font-skt", subsets: ["devanagari", "latin"], weight: "400", style: ["normal", "italic"] });
const ui = Noto_Sans_Devanagari({ variable: "--font-ui", subsets: ["devanagari", "latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: SITE_KEYWORDS,
  applicationName: SITE_NAME,
  // no site-wide canonical: child pages would inherit it and all point at "/". Each page sets its own.
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "hi_IN",
  },
  // title/description left out on purpose: child pages would inherit the home text; X falls back to og:title
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } },
  // Paste the token from Google Search Console ("HTML tag" method) into this env var.
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hi">
      <body className={`${geistSans.variable} ${geistMono.variable} ${skt.variable} ${ui.variable} min-h-screen`}>
        <Nav />
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-6">{children}</main>
      </body>
    </html>
  );
}
