import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const display = localFont({ src: "./fonts/playfair-display-latin.woff2", variable: "--font-display", weight: "400 900", display: "swap", fallback: ["Georgia", "serif"] });
const sans = localFont({ src: "./fonts/open-sans-latin.woff2", variable: "--font-sans", weight: "300 800", display: "swap", fallback: ["system-ui", "sans-serif"] });

const description =
  "A resort of 27 suites and villas among the rice fields of Tegallalang, Ubud. Infinity pool, Waras Spa, Balinese dining and a bamboo wedding chapel.";

// The share image must come from wherever this build is hosted; the canonical stays on the resort's own domain.
const shareImage = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "kuwarasan.com"}/img/hero.webp`;

export const metadata: Metadata = {
  metadataBase: new URL("https://kuwarasan.com"),
  title: "Kuwarasan A Pramana Experience, Ubud",
  description,
  alternates: { canonical: "/" },
  openGraph: { title: "Kuwarasan A Pramana Experience, Ubud", description, type: "website", images: [shareImage] },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#eef2ea", width: "device-width", initialScale: 1 };

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Resort",
  name: "Kuwarasan A Pramana Experience",
  url: "https://kuwarasan.com/",
  image: shareImage,
  telephone: "+62-361-9083377",
  email: "info@kuwarasan.com",
  address: { "@type": "PostalAddress", streetAddress: "Jalan Cinta, Br. Penusuan, Tegallalang", addressLocality: "Ubud", addressRegion: "Bali", postalCode: "80561", addressCountry: "ID" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
