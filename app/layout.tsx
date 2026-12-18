import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import Footer from "@/components/Footer";
import TopProgressBar from "@/components/TopProgressBar";
import GlobalStatsBanner from "@/components/GlobalStatsBanner";
import { Analytics } from "@vercel/analytics/next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#08080a" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL("https://photobid.space"),

  title: {
    default: "PhotoBid — The Internet's Billboard | Discover, Compete & Share",
    template: "%s | PhotoBid",
  },

  description:
    "PhotoBid is the internet's billboard. Creators upload photos, attach their social handles, and compete for the global #1 spotlight through community bidding and boosts.",

  applicationName: "PhotoBid",

  keywords: [
    "PhotoBid",
    "internet billboard",
    "photo bidding",
    "creator spotlight",
    "photo sharing",
    "image gallery",
    "discover creators",
    "visual competition",
    "social ranking",
    "digital billboard",
    "creators billboard",
  ],

  authors: [
    {
      name: "PhotoBid",
      url: "https://photobid.space",
    },
  ],

  creator: "PhotoBid",
  publisher: "PhotoBid",

  alternates: {
    canonical: "/",
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/logo.png",
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://photobid.space",
    siteName: "PhotoBid",
    title: "PhotoBid — The Internet's Billboard | Discover, Compete & Share",
    description:
      "Publish your visual artwork, attach your handle, and compete for the #1 spotlight on the internet's permanent billboard.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "PhotoBid — The Internet's Billboard",
        type: "image/png",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    site: "@krishkods",
    creator: "@krishkods",
    title: "PhotoBid — The Internet's Billboard | Discover, Compete & Share",
    description:
      "Publish your visual artwork, attach your handle, and compete for the #1 spotlight on the internet's permanent billboard.",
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

  category: "technology",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://photobid.space/#website",
      "url": "https://photobid.space",
      "name": "PhotoBid",
      "description":
        "The Internet's Billboard. Creators upload photos, attach their social handles, and compete for the global #1 spotlight.",
      "publisher": {
        "@id": "https://photobid.space/#organization",
      },
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://photobid.space/?q={search_term_string}",
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "Organization",
      "@id": "https://photobid.space/#organization",
      "name": "PhotoBid",
      "url": "https://photobid.space",
      "logo": {
        "@type": "ImageObject",
        "url": "https://photobid.space/photobid.png",
        "width": 512,
        "height": 512,
      },
      "sameAs": [
        "https://x.com/krishkods",
        "https://github.com/krishkhare049",
      ],
    },
    {
      "@type": "ItemList",
      "@id": "https://photobid.space/#navigation",
      "name": "Site Navigation",
      "itemListElement": [
        {
          "@type": "SiteNavigationElement",
          "position": 1,
          "name": "Explore Gallery",
          "description": "Discover top-ranked creator photos and community visual artworks.",
          "url": "https://photobid.space/gallery",
        },
        {
          "@type": "SiteNavigationElement",
          "position": 2,
          "name": "Publish Post",
          "description": "Upload a photo, attach your handle, and bid for the global billboard.",
          "url": "https://photobid.space/gallery",
        },
        {
          "@type": "SiteNavigationElement",
          "position": 3,
          "name": "How It Works",
          "description": "Learn how the PhotoBid competitive ranking and bidding system operates.",
          "url": "https://photobid.space/how-it-works",
        },
        {
          "@type": "SiteNavigationElement",
          "position": 4,
          "name": "Community Guidelines",
          "description": "Read our safety standards and community rules.",
          "url": "https://photobid.space/community-guidelines",
        },
        {
          "@type": "SiteNavigationElement",
          "position": 5,
          "name": "Content Policy",
          "description": "Our rules on permissible media, copyright, and safety.",
          "url": "https://photobid.space/content-policy",
        },
      ],
    },
  ],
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
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var theme = localStorage.getItem('theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              } catch (_) {}
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Analytics />
        <Suspense fallback={null}>
          <TopProgressBar />
        </Suspense>
        <div className="flex-1">
          {children}
        </div>
        <GlobalStatsBanner />
        <Footer />
      </body>
    </html>
  );
}
