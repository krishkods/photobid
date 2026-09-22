import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// export const metadata: Metadata = {
//   title: "Photobid — Internet's Billbord",
//   description: "Share photos and compete for the spotlight.",
// };

export const metadata = {
  metadataBase: new URL("https://photobid.space"),

  title: {
 title: "Photobid — Internet's Billbord",
    template: "%s | Photobid",
  },

  description:
    "Photobid is a public image-sharing platform where creators upload, discover, share, and value visual content.",

  applicationName: "Photobid",

  keywords: [
    "Photobid",
    "photo sharing",
    "image gallery",
    "discover images",
    "visual content",
    "photography community",
    "public image gallery",
  ],

  authors: [
    {
      name: "Photobid",
      url: "https://photobid.space",
    },
  ],

  creator: "Photobid",
  publisher: "Photobid",

  alternates: {
    canonical: "https://photobid.space",
  },

  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },

  openGraph: {
    type: "website",
    url: "https://photobid.space",
    siteName: "Photobid",
    title: "Photobid — Discover, Share and Value Images",
    description:
      "Discover, share, and value visual content on Photobid.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Photobid — Discover and share visual content",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Photobid — Discover, Share and Value Images",
    description:
      "Discover, share, and value visual content on Photobid.",
    images: ["/og-image.png"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Footer />
        </body>
    </html>
  );
}
