import type { MetadataRoute } from "next";
import { connectDb } from "@/lib/mongodb";
import Post from "@/models/Post";

export const runtime = "nodejs";
export const revalidate = 3600; // revalidate sitemap every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://photobid.space";

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/community-guidelines`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/content-policy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/guidelines`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/report`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  try {
    await connectDb();

    const posts = await Post.find({
      visibility: "public",
      status: "published",
      reviewStatus: { $ne: "rejected" },
      moderationStatus: "active",
    })
      .select("_id updatedAt createdAt bid")
      .sort({ bid: -1, createdAt: -1 })
      .limit(2000)
      .lean();

    const dynamicPostRoutes: MetadataRoute.Sitemap = posts.map((post) => {
      const bid = typeof post.bid === "number" ? post.bid : 0;
      const priority = bid >= 100 ? 0.9 : bid >= 20 ? 0.8 : 0.7;

      return {
        url: `${baseUrl}/post/${post._id}`,
        lastModified: post.updatedAt || post.createdAt || new Date(),
        changeFrequency: "daily",
        priority,
      };
    });

    return [...staticRoutes, ...dynamicPostRoutes];
  } catch (error) {
    console.error("Error generating dynamic sitemap:", error);
    return staticRoutes;
  }
}
