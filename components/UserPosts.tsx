"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import PostOwnerActions from "@/components/PostOwnerActions";
import AgeGatedImage from "@/components/AgeGatedImage";
import SharePostButton from "@/components/SharePostButton";
import BoostBidButton from "@/components/BoostBidButton";

type Post = {
  id: string;
  handle: string;
  socialUrl?: string;
  caption: string;
  imageUrl: string | null;
  contentRating: "general" | "nsfw";
  bid: number;
  status?: string;
  paymentStatus?: string | null;
  paymentId?: string | null;
  checkoutUrl?: string | null;
};

function statusLabel(post: Post) {
  if (post.status === "pending_payment") return "Awaiting payment";
  if (post.status === "payment_failed") return "Payment failed";
  if (post.status === "published") return "Published";

  return post.status?.replaceAll("_", " ") ?? "Unknown";
}

export default function UserPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Only one Manage Post panel can be open at a time.
  const [openPostId, setOpenPostId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/posts?mine=true");

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not load your posts."
        );
      }

      setPosts(data.posts);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not load your posts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <section className="mt-10 border-t border-zinc-200 pt-8 dark:border-white/10">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">
            Your uploads
          </p>

          <h2 className="mt-2 text-2xl font-black tracking-tight">
            Posts you manage
          </h2>
        </div>

        <span className="text-xs text-zinc-400">
          {posts.length} post{posts.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="mt-5 h-28 animate-pulse rounded-2xl bg-zinc-100 dark:bg-white/5" />
      ) : message ? (
        <p className="mt-5 text-sm text-red-600">
          {message}
        </p>
      ) : posts.length ? (
        <div className="mt-5 space-y-3">
          {posts.map((post) => {
            const isManageOpen = openPostId === post.id;

            return (
              <article
                key={post.id}
                className="
                  flex gap-3
                  rounded-2xl
                  border border-zinc-200/80
                  p-3
                  dark:border-white/10
                "
              >
                {/* Image */}
                {post.status === "published" ? (
                  <Link
                    href={`/post/${post.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="
                      h-20 w-20 shrink-0
                      overflow-hidden rounded-xl
                      bg-zinc-100
                      dark:bg-white/5
                    "
                  >
                    <AgeGatedImage
                      postId={post.id}
                      imageUrl={post.imageUrl}
                      contentRating={post.contentRating}
                      alt={`Post by @${post.handle}`}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                ) : (
                  <div
                    className="
                      flex h-20 w-20 shrink-0
                      items-center justify-center
                      rounded-xl
                      bg-zinc-100
                      text-[10px]
                      font-bold
                      uppercase
                      tracking-wide
                      text-zinc-500
                      dark:bg-white/5
                    "
                  >
                    Unpublished
                  </div>
                )}

                {/* Content */}
                <div className="min-w-0 flex-1">
                  {/* Handle + status */}
                  <div className="flex flex-wrap items-center gap-2">
                    {post.status === "published" ? (
                      <Link
                        href={`/post/${post.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="
                          font-bold
                          transition-colors
                          hover:text-blue-500
                        "
                      >
                        @{post.handle}
                      </Link>
                    ) : (
                      <span className="font-bold">
                        @{post.handle}
                      </span>
                    )}

                    <span
                      className="
                        rounded-full
                        bg-zinc-100
                        px-2 py-0.5
                        text-[10px]
                        font-bold
                        uppercase
                        tracking-wide
                        text-zinc-600
                        dark:bg-white/10
                        dark:text-zinc-300
                      "
                    >
                      {statusLabel(post)}
                    </span>
                  </div>

                  {/* Caption */}
                  {post.caption && (
                    <p
                      className="
                        mt-1
                        line-clamp-2
                        text-xs
                        text-zinc-500
                        dark:text-zinc-400
                      "
                    >
                      {post.caption}
                    </p>
                  )}

                  {/* Dodo checkout */}
                  {post.checkoutUrl && (
                    <a
                      href={post.checkoutUrl}
                      className="
                        mt-2
                        inline-flex
                        text-xs
                        font-bold
                        text-blue-600
                        hover:underline
                        dark:text-blue-300
                      "
                    >
                      Complete Dodo checkout →
                    </a>
                  )}

                  {/* Payment status */}
                  {post.paymentId &&
                    (post.status === "pending_payment" ||
                      post.status === "payment_failed") && (
                      <Link
                        href={`/payment/verification?paymentId=${encodeURIComponent(
                          post.paymentId
                        )}`}
                        className="
                          mt-2 ml-3
                          inline-flex
                          text-xs
                          font-semibold
                          text-zinc-500
                          transition-colors
                          hover:text-blue-500
                        "
                      >
                        Check payment status
                      </Link>
                    )}

                  {/* Published actions */}
                  {post.status === "published" && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <BoostBidButton
                        postId={post.id}
                        handle={post.handle}
                        currentBid={post.bid}
                        isOwner={true}
                        variant="pill"
                        size="sm"
                        label="Add to Bid"
                      />

                      <SharePostButton
                        postId={post.id}
                        handle={post.handle}
                        caption={post.caption}
                        variant="pill"
                        size="sm"
                      />

                      <PostOwnerActions
                        post={post}
                        onChanged={load}
                        allowDelete
                        isOpen={isManageOpen}
                        onOpen={() => setOpenPostId(post.id)}
                        onClose={() => setOpenPostId(null)}
                      />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p
          className="
            mt-5
            rounded-2xl
            bg-zinc-100
            px-4 py-5
            text-sm
            text-zinc-500
            dark:bg-white/5
          "
        >
          You have not published a post yet.
        </p>
      )}
    </section>
  );
}