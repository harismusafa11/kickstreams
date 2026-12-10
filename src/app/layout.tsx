import type { Metadata } from "next";
import { Barlow_Condensed, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import GlobalPopunder from "@/components/GlobalPopunder";
import { Analytics } from "@vercel/analytics/next";

const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow-condensed",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
});

const gscCode = process.env.NEXT_PUBLIC_GSC_VERIFICATION;

export const metadata: Metadata = {
  metadataBase: new URL("https://www.kicktvstreams.my.id"),
  title: {
    default: "kickTvStreams | Live Streaming Olahraga Gratis HD Tanpa VPN",
    template: "%s | kickTvStreams",
  },
  description:
    "Nonton live streaming sepak bola, basket NBA, UFC, MotoGP, F1, tenis, dan olahraga dunia secara gratis kualitas HD tanpa buffering dan tanpa VPN.",
  verification: gscCode
    ? {
        google: gscCode,
        yandex: "783adc4fe5423856",
        other: {
          monetag: "77cedfe5829a603f7e2827b79b4fc2dd",
        },
      }
    : {
        yandex: "783adc4fe5423856",
        other: {
          monetag: "77cedfe5829a603f7e2827b79b4fc2dd",
        },
      },
  keywords: [
    "nonton bola live",
    "streaming bola gratis",
    "live streaming sepak bola",
    "nonton ufc gratis",
    "nonton motogp live",
    "nonton f1 live",
    "streaming basket nba",
    "nonton bola tanpa vpn",
    "jadwal bola malam ini",
    "kicktvstreams",
  ],
  icons: {
    icon: "/log0.webp",
    shortcut: "/log0.webp",
    apple: "/log0.webp",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: "kickTvStreams | Live Streaming Olahraga Gratis HD",
    description:
      "Nonton live streaming sepak bola, basket NBA, UFC, F1, dan MotoGP secara langsung dan gratis.",
    type: "website",
    locale: "id_ID",
    siteName: "kickTvStreams",
    images: [
      {
        url: "/log0.webp",
        width: 800,
        height: 600,
        alt: "kickTvStreams",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "kickTvStreams | Live Streaming Olahraga Gratis HD",
    description: "Nonton live streaming olahraga gratis tanpa buffering.",
    images: ["/log0.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${barlowCondensed.variable} ${plusJakarta.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        <GlobalPopunder />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
