"use client";

import Link from "next/link";
import { useCallback, useState } from "react";

import AgeGatedImage from "@/components/AgeGatedImage";
import SharePostButton from "@/components/SharePostButton";
import BoostBidButton from "@/components/BoostBidButton";
import { trackProfileVisit } from "@/lib/track-profile-visit";

export type Post = {
  id: string;
  handle: string;
  socialUrl: string;
  profileClickCount: number;
  caption: string;
  category?: string;
  imageUrl: string;
  contentRating: "general" | "nsfw";
  bid: number;
  boostCount?: number;
  createdAt: string;
  isOwner: boolean;
};

export const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export const POSTS_PER_PAGE = 60;

type GalleryGridProps = {
  posts: Post[];
  page: number;
  pageCount: number;
  loading: boolean;
  onPageChange: (updater: (p: number) => number) => void;
  onPostsChange: (updater: (prev: Post[]) => Post[]) => void;
  onReload: () => Promise<void> | void;
};

/* =========================================================
   RANK STYLE
========================================================= */

function getRankStyle(rank: number) {
  if (rank === 1) {
    return "border-amber-300/70 bg-amber-400/20 text-amber-50";
  }

  if (rank === 2) {
    return "border-slate-200/50 bg-slate-200/20 text-white";
  }

  if (rank === 3) {
    return "border-orange-300/60 bg-orange-400/20 text-orange-50";
  }

  return "border-white/20 bg-black/35 text-white";
}

/* =========================================================
   SMALL ICON BUTTON
========================================================= */

function ImageIconButton({
  children,
  label,
  onClick,
  href,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  href?: string;
}) {
  const className = `
    flex
    h-8
    w-8
    shrink-0
    items-center
    justify-center
    rounded-full
    border
    border-white/20
    bg-black/35
    text-white
    shadow-sm
    backdrop-blur-md
    transition-all
    duration-200
    hover:border-white/40
    hover:bg-black/55
    hover:scale-105
    active:scale-95
  `;

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        aria-label={label}
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={className}
    >
      {children}
    </button>
  );
}

/* =========================================================
   POST CARD
========================================================= */

type PostCardProps = {
  post: Post;
  rank: number;

  /**
   * Shared gallery action state.
   *
   * Only ONE post can have an action panel open.
   */
  openPostActionId: string | null;
  setOpenPostActionId: (id: string | null) => void;

  onPostsChange: (updater: (prev: Post[]) => Post[]) => void;
  onReload: () => Promise<void> | void;
};

function PostCard({
  post,
  rank,
  openPostActionId,
  setOpenPostActionId,
  onPostsChange,
  onReload,
}: PostCardProps) {
  const handleProfileClick = useCallback(() => {
    const isNew = trackProfileVisit(post.id);

    if (!isNew) {
      return;
    }

    onPostsChange((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? {
              ...p,
              profileClickCount:
                (p.profileClickCount ?? 0) + 1,
            }
          : p
      )
    );
  }, [onPostsChange, post.id]);

  const actionIsOpen = openPostActionId === post.id;

  return (
    <article
      className={`
        group
        relative
        min-w-0
        overflow-visible
        rounded-2xl
        transition-all
        duration-300
        ${actionIsOpen ? "z-40" : "z-0"}
      `}
    >
      {/* =================================================
          IMAGE CARD
      ================================================= */}

      <div
        className="
          relative
          overflow-hidden
          rounded-2xl
          bg-zinc-100
          shadow-sm
          ring-1
          ring-black/[0.06]
          dark:bg-zinc-900
          dark:ring-white/[0.08]
        "
      >
        {/* Image */}

        <div className="relative w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950">
          <AgeGatedImage
            postId={post.id}
            imageUrl={post.imageUrl}
            contentRating={post.contentRating}
            alt={`Post by @${post.handle}`}
            priority={rank <= 4}
            className="
              block
              h-auto
              w-full
              object-contain
              transition-transform
              duration-700
              ease-out
              group-hover:scale-[1.015]
            "
          />
        </div>

        {/* =================================================
            TOP OVERLAY
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            inset-x-0
            top-0
            z-20
            flex
            items-start
            justify-between
            p-3
          "
        >
          {/* Rank */}

          <div
            className={`
              rounded-full
              border
              px-2.5
              py-1.5
              text-[10px]
              font-bold
              leading-none
              shadow-sm
              backdrop-blur-md
              ${getRankStyle(rank)}
            `}
          >
            #{rank}
          </div>

          {/* Bid */}

          <div
            className="
              rounded-full
              border
              border-white/25
              bg-black/50
              px-3.5
              py-2
              text-sm
              font-black
              leading-none
              tracking-tight
              text-white
              shadow-lg
              backdrop-blur-md
            "
          >
            {money.format(post.bid)}
          </div>
        </div>

        {/* =================================================
            CATEGORY
        ================================================= */}

        {post.category && (
          <div
            className="
              absolute
              left-3
              top-12
              z-20
              rounded-full
              border
              border-white/15
              bg-black/40
              px-2.5
              py-1
              text-[9px]
              font-medium
              leading-none
              text-white
              backdrop-blur-md
            "
          >
            {post.category}
          </div>
        )}

        {/* =================================================
            BOTTOM GRADIENT
        ================================================= */}

        <div
          className="
            pointer-events-none
            absolute
            inset-x-0
            bottom-0
            z-10
            h-44
            bg-gradient-to-t
            from-black/90
            via-black/55
            to-transparent
          "
        />

        {/* =================================================
            BOTTOM INFORMATION
        ================================================= */}

        <div
          className="
            absolute
            inset-x-0
            bottom-0
            z-20
            p-3
            sm:p-3.5
          "
        >
          <div className="flex items-end justify-between gap-3">
            {/* Left side */}

            <div className="min-w-0 flex-1">
              {/* Caption */}

              {post.caption && (
                <p
                  className="
                    mb-2
                    line-clamp-2
                    max-w-[85%]
                    text-[11px]
                    font-medium
                    leading-[1.05rem]
                    text-white
                    drop-shadow-sm
                    sm:text-xs
                  "
                >
                  {post.caption}
                </p>
              )}

              {/* Creator */}

              <div className="flex min-w-0 items-center gap-2">
                {/* <div
                  className="
                    flex
                    h-7
                    w-7
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    border
                    border-white/20
                    bg-white/15
                    text-[10px]
                    font-bold
                    text-white
                    backdrop-blur-md
                  "
                >
                  {post.handle
                    ?.slice(0, 1)
                    ?.toUpperCase() || "U"}
                </div> */}

                <Link
                  href={`/post/${post.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="
                    min-w-0
                    truncate
                    text-xs
                    font-bold
                    tracking-tight
                    text-white
                    drop-shadow-sm
                    transition-opacity
                    hover:opacity-75
                  "
                >
                  @{post.handle || "anonymous"}
                </Link>
              </div>
            </div>

            {/* =================================================
                RIGHT ACTIONS
            ================================================= */}

            <div className="flex shrink-0 items-center gap-1.5">
              {/* Social profile */}

              {post.socialUrl && (
                <ImageIconButton
                  href={post.socialUrl}
                  label={`Visit @${post.handle} social profile`}
                  onClick={handleProfileClick}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-3.5 w-3.5"
                    aria-hidden="true"
                  >
                    <path
                      d="M7 17 17 7M8 7h9v9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </ImageIconButton>
              )}
              {/* Share */}

              <SharePostButton
                postId={post.id}
                handle={post.handle}
                caption={post.caption}
                size="sm"
              />


              {/* Bid */}

              <div className="relative">
                <BoostBidButton
                  postId={post.id}
                  handle={post.handle}
                  currentBid={post.bid}
                  isOwner={post.isOwner}
                  variant="primary"
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

    </article>
  );
}

/* =========================================================
   LOADING SKELETON
========================================================= */

function GallerySkeleton() {
  return (
    <div
      className="
        mx-auto
        grid
        w-full
        max-w-[680px]
        grid-cols-1
        gap-4
        sm:max-w-none
        sm:grid-cols-2
        sm:gap-5
      "
    >
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="
            overflow-hidden
            rounded-2xl
            border
            border-zinc-200/70
            bg-white
            dark:border-white/[0.08]
            dark:bg-white/[0.035]
          "
        >
          <div
            className="
              aspect-square
              w-full
              animate-pulse
              bg-zinc-200
              dark:bg-white/[0.06]
            "
          />
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState() {
  return (
    <div
      className="
        rounded-2xl
        border
        border-dashed
        border-zinc-300
        px-6
        py-14
        text-center
        dark:border-white/10
      "
    >
      <div
        className="
          mx-auto
          flex
          h-11
          w-11
          items-center
          justify-center
          rounded-full
          bg-zinc-100
          text-zinc-400
          dark:bg-white/[0.05]
        "
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            d="M12 5v14M5 12h14"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <h3 className="mt-4 text-base font-bold tracking-tight text-zinc-900 dark:text-white">
        Nothing here yet.
      </h3>

      <p className="mx-auto mt-1.5 max-w-sm text-xs leading-5 text-zinc-500 dark:text-zinc-400">
        Be the first creator to claim the spotlight.
      </p>
    </div>
  );
}

/* =========================================================
   PAGINATION
========================================================= */

function Pagination({
  page,
  pageCount,
  loading,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  loading: boolean;
  onPageChange: (updater: (p: number) => number) => void;
}) {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <div
      className="
        mt-6
        flex
        items-center
        justify-between
        border-t
        border-zinc-200/70
        pt-4
        dark:border-white/10
      "
    >
      <button
        type="button"
        onClick={() =>
          onPageChange((p) => Math.max(1, p - 1))
        }
        disabled={page === 1 || loading}
        className="
          flex
          items-center
          gap-1.5
          rounded-full
          border
          border-zinc-200
          px-3
          py-2
          text-[10px]
          font-semibold
          text-zinc-600
          transition
          hover:border-zinc-300
          hover:text-zinc-900
          disabled:cursor-not-allowed
          disabled:opacity-30
          dark:border-white/10
          dark:text-zinc-400
          dark:hover:border-white/20
          dark:hover:text-white
        "
      >
        <span>←</span>
        Previous
      </button>

      <div
        className="
          flex
          items-center
          gap-1.5
          text-[10px]
          font-semibold
          text-zinc-400
        "
      >
        <span className="text-blue-500">
          {page}
        </span>

        <span>/</span>

        <span>{pageCount}</span>
      </div>

      <button
        type="button"
        onClick={() =>
          onPageChange((p) =>
            Math.min(pageCount, p + 1)
          )
        }
        disabled={page === pageCount || loading}
        className="
          flex
          items-center
          gap-1.5
          rounded-full
          border
          border-zinc-200
          px-3
          py-2
          text-[10px]
          font-semibold
          text-zinc-600
          transition
          hover:border-zinc-300
          hover:text-zinc-900
          disabled:cursor-not-allowed
          disabled:opacity-30
          dark:border-white/10
          dark:text-zinc-400
          dark:hover:border-white/20
          dark:hover:text-white
        "
      >
        Next
        <span>→</span>
      </button>
    </div>
  );
}

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function GalleryGrid({
  posts,
  page,
  pageCount,
  loading,
  onPageChange,
  onPostsChange,
  onReload,
}: GalleryGridProps) {
  /*
   * One shared action state for the entire gallery.
   *
   * This guarantees:
   *
   * #1 Manage open
   *       ↓
   * #2 Report clicked
   *       ↓
   * #1 closes
   * #2 opens
   */
  const [openPostActionId, setOpenPostActionId] =
    useState<string | null>(null);

  return (
    <div className="relative">
      {/* =================================================
          HEADER
      ================================================= */}

      <div className="mb-5 flex items-end justify-between gap-4 sm:mb-6">
        <div>
          <h2
            className="
              text-2xl
              font-black
              leading-none
              tracking-[-0.045em]
              text-zinc-950
              sm:text-3xl
              dark:text-white
            "
          >
            The spotlight
            <span className="text-blue-500">.</span>
          </h2>

          <p className="mt-1.5 text-xs text-zinc-500 sm:text-sm dark:text-zinc-400">
            Discover what the community is bidding on.
          </p>
        </div>
      </div>

      {/* =================================================
          CONTENT
      ================================================= */}

      {loading ? (
        <GallerySkeleton />
      ) : posts.length > 0 ? (
        /*
         * STRICT SEQUENTIAL GRID
         *
         * Desktop:
         *
         * #1  #2
         * #3  #4
         * #5  #6
         * #7  #8
         *
         * Mobile:
         *
         * #1
         * #2
         * #3
         * #4
         *
         * No masonry/reordering.
         */
        <div
          className="
            mx-auto
            grid
            w-full
            max-w-[680px]
            grid-cols-1
            items-start
            gap-4
            sm:max-w-none
            sm:grid-cols-2
            sm:gap-5
          "
        >
          {posts.map((post, index) => {
            const rank =
              (page - 1) * POSTS_PER_PAGE +
              index +
              1;

            return (
              <PostCard
                key={post.id}
                post={post}
                rank={rank}
                openPostActionId={openPostActionId}
                setOpenPostActionId={
                  setOpenPostActionId
                }
                onPostsChange={onPostsChange}
                onReload={onReload}
              />
            );
          })}
        </div>
      ) : (
        <EmptyState />
      )}

      {/* =================================================
          PAGINATION
      ================================================= */}

      <Pagination
        page={page}
        pageCount={pageCount}
        loading={loading}
        onPageChange={onPageChange}
      />
    </div>
  );
}