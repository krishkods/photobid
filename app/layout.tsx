import type { Metadata, Viewport } from "next";
<<<<<<< HEAD
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import Footer from "@/components/Footer";
import TopProgressBar from "@/components/TopProgressBar";
import GlobalStatsBanner from "@/components/GlobalStatsBanner";
=======
import { Montserrat } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
import { Analytics } from "@vercel/analytics/next";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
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
<<<<<<< HEAD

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
=======
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
<<<<<<< HEAD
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
=======
      className={`${montserrat.variable} font-sans h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Analytics />
        {children}
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
        <Footer />
      </body>
    </html>
  );
}
