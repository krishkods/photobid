import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#08080a" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://ratemycountry.lol"),

  title: {
    default: "RateMyCountry — Global Country Rankings & Voting Leaderboard",
    template: "%s | RateMyCountry",
  },

  description:
    "Vote for your country and watch it climb the global leaderboard. Ranked by community votes with official flags. Fixed $1.00 bid per vote.",

  applicationName: "RateMyCountry",

  keywords: [
    "RateMyCountry",
    "country rankings",
    "vote for country",
    "world country leaderboard",
    "country flags",
    "rank countries",
  ],

  icons: {
    icon: "/favicon.ico",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://ratemycountry.lol",
    siteName: "RateMyCountry",
    title: "RateMyCountry — Global Country Rankings & Voting Leaderboard",
    description:
      "Vote for your country and watch it climb the global leaderboard with official flags. Cast your vote for $1.00.",
  },

  twitter: {
    card: "summary_large_image",
    title: "RateMyCountry — Global Country Rankings",
    description:
      "Vote for your country and watch it climb the global leaderboard with official flags.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Analytics />
        {children}
        <Footer />
      </body>
    </html>
  );
}
