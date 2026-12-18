"use client";

import Link from "next/link";
import ReportPostButton from "@/components/ReportPostButton";
import PostOwnerActions from "@/components/PostOwnerActions";
import AgeGatedImage from "@/components/AgeGatedImage";
import SharePostButton from "@/components/SharePostButton";
import BoostBidButton from "@/components/BoostBidButton";
import BiddingWarFlare from "@/components/BiddingWarFlare";
import { trackProfileVisit } from "@/lib/track-profile-visit";

export type SpotlightPost = {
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

type SpotlightCardProps = {
  post: SpotlightPost;
  rank: number;
  index: number;
  money: Intl.NumberFormat;
  diagrams: Array<{
    name: string;
    svg: React.ReactNode;
  }>;
  onProfileVisit: (postId: string) => void;
  onChanged?: () => Promise<void> | void;
};

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="absolute left-2 top-2 z-20 flex items-center gap-1.5 rounded-full border border-amber-400/70 bg-gradient-to-r from-amber-950/90 via-black/85 to-yellow-950/90 px-2.5 py-1 text-white shadow-[0_0_16px_rgba(245,158,11,0.4)] backdrop-blur-xl ring-1 ring-amber-400/40 sm:left-3 sm:top-3 sm:gap-2 sm:px-3 sm:py-1.5 md:left-4 md:top-4">
        <svg
          className="h-3.5 w-3.5 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.9)] sm:h-4 sm:w-4"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5ZM5 18H19C19.5523 18 20 18.4477 20 19C20 19.5523 19.5523 20 19 20H5C4.44772 20 4 19.5523 5 18Z" />
        </svg>

        <span className="text-[8px] font-black uppercase tracking-[0.14em] text-amber-300 sm:text-[9px]">
          1st
        </span>

        <span className="text-xs font-black text-amber-200 sm:text-sm">
          #1
        </span>
      </div>
    );
  }

  if (rank === 2) {
    return (
      <div className="absolute left-2 top-2 z-20 flex items-center gap-1.5 rounded-full border border-slate-300/70 bg-gradient-to-r from-slate-900/90 via-black/85 to-zinc-900/90 px-2.5 py-1 text-white shadow-[0_0_16px_rgba(203,213,225,0.35)] backdrop-blur-xl ring-1 ring-slate-300/40 sm:left-3 sm:top-3 sm:gap-2 sm:px-3 sm:py-1.5 md:left-4 md:top-4">
        <svg
          className="h-3.5 w-3.5 text-slate-200 drop-shadow-[0_0_6px_rgba(226,232,240,0.8)] sm:h-4 sm:w-4"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5ZM5 18H19C19.5523 18 20 18.4477 20 19C20 19.5523 19 20 19 20H5C4.44772 20 4 19.5523 4 19C4 18.4477 4 18 5 18Z" />
        </svg>

        <span className="text-[8px] font-black uppercase tracking-[0.14em] text-slate-300 sm:text-[9px]">
          2nd
        </span>

        <span className="text-xs font-black text-slate-100 sm:text-sm">
          #2
        </span>
      </div>
    );
  }

  if (rank === 3) {
    return (
      <div className="absolute left-2 top-2 z-20 flex items-center gap-1.5 rounded-full border border-amber-700/70 bg-gradient-to-r from-stone-900/90 via-black/85 to-orange-950/90 px-2.5 py-1 text-white shadow-[0_0_16px_rgba(217,119,6,0.35)] backdrop-blur-xl ring-1 ring-amber-600/40 sm:left-3 sm:top-3 sm:gap-2 sm:px-3 sm:py-1.5 md:left-4 md:top-4">
        <svg
          className="h-3.5 w-3.5 text-amber-500 drop-shadow-[0_0_6px_rgba(245,158,11,0.6)] sm:h-4 sm:w-4"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M5 16L3 5L8.5 10L12 4L15.5 10L21 5L19 16H5ZM5 18H19C19.5523 18 20 18.4477 20 19C20 19.5523 19.5523 20 19 20H5C4.44772 20 4 19.5523 4 19C4 18.4477 4 18 5 18Z" />
        </svg>

        <span className="text-[8px] font-black uppercase tracking-[0.14em] text-amber-500 sm:text-[9px]">
          3rd
        </span>

        <span className="text-xs font-black text-amber-400 sm:text-sm">
          #3
        </span>
      </div>
    );
  }

  return (
    <div className="absolute left-2 top-2 z-20 flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2 py-1 text-white shadow-lg backdrop-blur-xl sm:left-3 sm:top-3 sm:gap-1.5 sm:px-2.5 sm:py-1.5 md:left-4 md:top-4 md:gap-2 md:px-3 md:py-2">
      <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-white/60 sm:text-[9px] md:text-[9px] md:tracking-[0.18em]">
        Rank
      </span>

      <span className="text-xs font-black text-blue-300 sm:text-sm">
        #{rank}
      </span>
    </div>
  );
}

export default function SpotlightCard({
  post,
  rank,
  index,
  money,
  diagrams,
  onProfileVisit,
  onChanged,
}: SpotlightCardProps) {
  const diagram = diagrams[index % diagrams.length];

  const handleProfileClick = () => {
    const isNew = trackProfileVisit(post.id);

    if (isNew) {
      onProfileVisit(post.id);
    }
  };

  return (
    <article
      className={`group relative flex w-full min-w-0 flex-col overflow-hidden rounded-[1.5rem] border bg-white/90 shadow-sm backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 sm:rounded-[2rem] dark:bg-white/[0.035] ${
        rank === 1
          ? "border-amber-400/50 shadow-amber-500/[0.08] hover:border-amber-400 hover:shadow-2xl hover:shadow-amber-500/20 dark:border-amber-400/40 dark:hover:border-amber-400/80"
          : rank === 2
          ? "border-slate-300/60 shadow-slate-400/[0.08] hover:border-slate-300 hover:shadow-2xl hover:shadow-slate-400/20 dark:border-slate-300/40 dark:hover:border-slate-300/80"
          : rank === 3
          ? "border-amber-700/50 shadow-amber-700/[0.08] hover:border-amber-600 hover:shadow-2xl hover:shadow-amber-600/20 dark:border-amber-700/40 dark:hover:border-amber-600/80"
          : "border-zinc-200/70 hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-500/[0.08] dark:border-white/[0.08] dark:hover:border-blue-500/30"
      }`}
    >
      {/* IMAGE SECTION */}
      <div className="relative mx-auto flex min-h-[220px] w-full items-center justify-center overflow-hidden bg-zinc-100 p-2 dark:bg-zinc-900 sm:min-h-[300px] sm:p-4 md:min-h-[380px] md:p-6">
        {/* Decorative Diagram */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-blue-500/[0.13] transition duration-700 group-hover:rotate-6 group-hover:scale-110 sm:p-6"
          style={{
            transform: `rotate(${(index % 5) * 4 - 8}deg)`,
          }}
        >
          {diagram.svg}
        </div>

        {/* Decorative Ring */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[75%] w-[75%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-500/[0.08]" />

        {/* Rank */}
        <RankBadge rank={rank} />

        {/* Bid Badge */}
        <div className="absolute right-2 top-2 z-20 rounded-full bg-white/95 px-2 py-1.5 text-[8px] font-black text-blue-600 shadow-lg backdrop-blur-xl sm:right-3 sm:top-3 sm:px-3 sm:py-2 sm:text-[10px] md:right-4 md:top-4 dark:bg-zinc-950/90 dark:text-blue-300">
          {money.format(post.bid)} BID
        </div>

        {/* Image */}
        <div className="relative z-10 flex min-h-[170px] max-h-[500px] w-full max-w-[500px] items-center justify-center overflow-hidden rounded-[1rem] shadow-2xl shadow-black/10 ring-1 ring-black/5 sm:min-h-[220px] sm:rounded-[1.5rem] md:min-h-[240px] dark:ring-white/10">
          <AgeGatedImage
            postId={post.id}
            imageUrl={post.imageUrl}
            contentRating={post.contentRating}
            alt={`Post by @${post.handle}`}
            priority={rank <= 4}
            className="block h-auto max-h-[500px] max-w-full object-contain transition duration-700 group-hover:scale-[1.015]"
          />
        </div>

        {/* Bottom Labels */}
        <div className="pointer-events-none absolute bottom-2 left-2 right-2 z-20 flex items-center justify-between gap-1.5 sm:bottom-3 sm:left-3 sm:right-3 md:bottom-4 md:left-4 md:right-4">
          <div className="flex min-w-0 items-center gap-1.5 rounded-full bg-black/60 px-2 py-1 text-[9px] font-semibold text-white backdrop-blur-xl sm:gap-2 sm:px-3 sm:py-1.5 sm:text-[10px]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

            {post.category || "Spotlight"}
          </div>

          {(post.profileClickCount ?? 0) > 0 && (
            <div className="flex shrink-0 items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-[9px] font-semibold text-white/90 backdrop-blur-xl sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[10px]">
              <span>👁</span>

              <span>
                {post.profileClickCount} visit
                {post.profileClickCount === 1 ? "" : "s"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* CARD CONTENT */}
      <div className="relative flex flex-1 flex-col p-4 sm:p-5 md:p-6">
        {/* Decorative SVG */}
        <svg
          className="pointer-events-none absolute bottom-0 right-0 h-28 w-28 text-blue-500/[0.05]"
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M0 100L100 0M20 100L100 20M40 100L100 40M60 100L100 60M80 100L100 80"
            stroke="currentColor"
            strokeWidth="1"
          />
        </svg>

        {/* Creator */}
        <div className="relative flex flex-wrap items-center justify-between gap-3 sm:gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-violet-600 text-xs font-black text-white shadow-lg shadow-blue-500/20 sm:h-11 sm:w-11 sm:text-sm">
              {post.handle?.slice(0, 1)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <Link
                href={`/post/${post.id}`}
                target="_blank"
                rel="noreferrer"
                className="block max-w-[120px] truncate text-xs font-black tracking-tight text-zinc-950 hover:text-blue-500 dark:text-white sm:max-w-[180px] sm:text-sm"
              >
                @{post.handle || "anonymous"}
              </Link>

              <p className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.1em] text-zinc-400 sm:text-[10px] sm:tracking-[0.15em]">
                Featured creator
              </p>
            </div>
          </div>

          {/* Creator Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <SharePostButton
              postId={post.id}
              handle={post.handle}
              caption={post.caption}
              size="md"
            />

            {post.socialUrl && (
              <a
                href={post.socialUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Visit @${post.handle} social profile`}
                onClick={handleProfileClick}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-500 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-blue-500/10 sm:h-10 sm:w-10"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-4 w-4"
                >
                  <path
                    d="M7 17 17 7M8 7h9v9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* Caption */}
        <p className="relative mt-3 break-words text-xs leading-5 text-zinc-600 sm:mt-4 sm:text-sm sm:leading-6 md:mt-5 md:leading-7 dark:text-zinc-300">
          {post.caption || "A moment worth discovering."}
        </p>

        {/* Bid Information */}
        <div className="relative mt-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-3.5 dark:border-blue-500/10 dark:bg-blue-500/[0.06] sm:mt-4 sm:p-4 md:mt-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-500">
                Current bid
              </p>

              <p className="mt-1 text-xl font-black tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
                {money.format(post.bid)}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {(post.boostCount || 0) > 0 && (
                <BiddingWarFlare
                  boostCount={post.boostCount}
                  size="sm"
                />
              )}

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

        {/* Bottom Actions */}
        <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-3 dark:border-white/[0.08] sm:mt-auto sm:gap-3 sm:pt-4">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path d="M12 3L14.8 8.7L21 9.6L16.5 14L17.6 20.2L12 17.3L6.4 20.2L7.5 14L3 9.6L9.2 8.7L12 3Z" />
            </svg>

            Community spotlight
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <SharePostButton
              postId={post.id}
              handle={post.handle}
              caption={post.caption}
              variant="pill"
              size="sm"
            />

            {post.isOwner ? (
              <PostOwnerActions
                post={post}
                onChanged={async () => {
                  await onChanged?.();
                }}
                allowDelete={false}
              />
            ) : (
              <ReportPostButton postId={post.id} />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}