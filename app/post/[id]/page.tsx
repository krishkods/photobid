import type { Metadata } from "next";
import mongoose from "mongoose";
import PostDetail from "@/components/PostDetail";
import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";

export const runtime = "nodejs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const baseUrl = "https://photobid.space";

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return {
      title: "Post Not Found",
      description: "The requested post could not be found on PhotoBid.",
      robots: { index: false, follow: false },
    };
  }

  try {
    await connectDb();
    const post = await Post.findById(id).lean();

    if (
      !post ||
      post.status !== "published" ||
      post.visibility !== "public" ||
      post.reviewStatus === "rejected" ||
      post.moderationStatus === "hidden"
    ) {
      return {
        title: "Post Not Available",
        description: "This post is no longer available on PhotoBid.",
        robots: { index: false, follow: false },
      };
    }

    const cleanHandle = post.handle.replace(/^@/, "");
    const title = `@${cleanHandle} — $${(post.bid ?? 0).toFixed(2)} Spotlight`;
    const cleanCaption = post.caption ? post.caption.slice(0, 155) : "";
    const description = cleanCaption
      ? `${cleanCaption} — Featured on PhotoBid with a $${(post.bid ?? 0).toFixed(2)} bid.`
      : `Explore @${cleanHandle}'s visual post on PhotoBid. Current winning bid: $${(post.bid ?? 0).toFixed(2)}. Discover and boost their spotlight.`;

    const canonicalUrl = `${baseUrl}/post/${id}`;
    const previewImage =
      post.contentRating === "nsfw" || !post.imageUrl
        ? `${baseUrl}/og-image.png`
        : post.imageUrl;

    return {
      title,
      description,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        type: "article",
        url: canonicalUrl,
        siteName: "PhotoBid",
        title: `${title} | PhotoBid`,
        description,
        publishedTime: post.createdAt ? new Date(post.createdAt).toISOString() : undefined,
        authors: [`@${cleanHandle}`],
        images: [
          {
            url: previewImage,
            width: 1200,
            height: 630,
            alt: `@${cleanHandle} on PhotoBid`,
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: `${title} | PhotoBid`,
        description,
        images: [previewImage],
        creator: `@${cleanHandle}`,
      },
      robots: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    };
  } catch (error) {
    console.error("Error generating post metadata:", error);
    return {
      title: "PhotoBid Spotlight Post",
      description: "Discover and compete on PhotoBid, the internet's billboard.",
    };
  }
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let postJsonLd: Record<string, unknown> | null = null;

  if (mongoose.Types.ObjectId.isValid(id)) {
    try {
      await connectDb();
      const post = await Post.findById(id).lean();

      if (
        post &&
        post.status === "published" &&
        post.visibility === "public" &&
        post.reviewStatus !== "rejected" &&
        post.moderationStatus !== "hidden"
      ) {
        const cleanHandle = post.handle.replace(/^@/, "");
        const postUrl = `https://photobid.space/post/${id}`;
        const imageUrl = post.imageUrl || "https://photobid.space/og-image.png";

        postJsonLd = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              "itemListElement": [
                {
                  "@type": "ListItem",
                  "position": 1,
                  "name": "Home",
                  "item": "https://photobid.space",
                },
                {
                  "@type": "ListItem",
                  "position": 2,
                  "name": "Gallery",
                  "item": "https://photobid.space/#gallery",
                },
                {
                  "@type": "ListItem",
                  "position": 3,
                  "name": `@${cleanHandle}`,
                  "item": postUrl,
                },
              ],
            },
            {
              "@type": "VisualArtwork",
              "@id": `${postUrl}#artwork`,
              "url": postUrl,
              "name": `@${cleanHandle}'s Spotlight on PhotoBid`,
              "description": post.caption || `Visual spotlight by @${cleanHandle}`,
              "image": imageUrl,
              "dateCreated": post.createdAt,
              "artform": "Digital Photography",
              "creator": {
                "@type": "Person",
                "name": `@${cleanHandle}`,
                ...(post.socialUrl ? { "sameAs": post.socialUrl } : {}),
              },
              "interactionStatistic": {
                "@type": "InteractionCounter",
                "interactionType": "https://schema.org/ViewAction",
                "userInteractionCount": post.profileClickCount ?? 0,
              },
              "offers": {
                "@type": "Offer",
                "price": post.bid ?? 0,
                "priceCurrency": "USD",
                "availability": "https://schema.org/InStock",
                "url": postUrl,
              },
            },
          ],
        };
      }
    } catch {
      // Graceful fallback
    }
  }

  return (
    <>
      {postJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(postJsonLd) }}
        />
      )}
      <PostDetail id={id} />
    </>
  );
}
