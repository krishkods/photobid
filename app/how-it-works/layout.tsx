import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How It Works — The Internet's Billboard",
  description:
    "Learn how PhotoBid works: upload your photo, attach your handle, place bids, and climb the rankings on the internet's billboard.",
  alternates: {
    canonical: "/how-it-works",
  },
  openGraph: {
    title: "How It Works | PhotoBid",
    description:
      "Learn how PhotoBid works: upload your photo, attach your handle, place bids, and climb the rankings on the internet's billboard.",
    url: "https://photobid.space/how-it-works",
  },
};

export default function HowItWorksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
