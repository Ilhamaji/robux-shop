import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteConfig } from "@/lib/config";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: `${siteConfig.name} — Robux via Username, Tanpa Password`,
    template: `%s · ${siteConfig.name}`,
  },
  description:
    "Top up Robux via username tanpa password. Pilih paket, bayar otomatis lewat QRIS atau e-wallet, lalu pantau status pengiriman Robux secara real-time.",
  applicationName: siteConfig.name,
  keywords: [
    "beli robux",
    "top up robux",
    "robux murah",
    "robux via username",
    "robux tanpa password",
  ],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — Robux via Username`,
    description:
      "Cukup username Roblox. Bayar otomatis, Robux dikirim ke akunmu, status bisa dicek kapan saja.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — Robux via Username`,
    description:
      "Cukup username Roblox. Bayar otomatis, Robux dikirim ke akunmu, status bisa dicek kapan saja.",
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0c10",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#konten"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-acid focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-paper"
        >
          Lompat ke konten
        </a>
        <SiteHeader />
        <main id="konten" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
