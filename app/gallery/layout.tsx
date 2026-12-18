import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Live Gallery — The Internet's Billboard",
  description:
    "Discover top-ranked creator photos, community visual artworks, and live bidding rankings on PhotoBid.",
  alternates: {
    canonical: "/gallery",
  },
  openGraph: {
    title: "Live Gallery — The Internet's Billboard | PhotoBid",
    description:
      "Discover top-ranked creator photos, community visual artworks, and live bidding rankings on PhotoBid.",
    url: "https://photobid.space/gallery",
  },
};

export default function GalleryLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
