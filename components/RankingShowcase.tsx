"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import AgeGatedImage from "@/components/AgeGatedImage";

type Theme = "violet" | "sunset" | "ocean";

type RankedPost = {
  id?: string;
  rank: number;
  handle: string;
  socialUrl?: string;
  profileClickCount?: number;
  time: string;
  caption: string;
  imageUrl?: string;
  contentRating?: "general" | "nsfw";
  theme: Theme;
};

const rankedPosts: RankedPost[] = [];

function PlaceholderArtwork({
  rank,
  theme,
}: {
  rank: number;
  theme: Theme;
}) {
  const colors = {
    violet: ["#DDD6FE", "#E879F9", "#7C3AED"],
    sunset: ["#FDE68A", "#F9A8D4", "#EA580C"],
    ocean: ["#CFFAFE", "#7DD3FC", "#2563EB"],
  }[theme];

  const gradientId = `showcase-${theme}-${rank}`;

  return (
    <svg
      viewBox="0 0 400 470"
      className="h-full w-full"
      role="img"
      aria-label={`Placeholder artwork for ranked post ${rank}`}
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0"
          y1="0"
          x2="400"
          y2="470"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor={colors[0]} />
          <stop offset="0.55" stopColor={colors[1]} />
          <stop offset="1" stopColor={colors[2]} />
        </linearGradient>
      </defs>

      <rect
        width="400"
        height="470"
        rx="28"
        fill={`url(#${gradientId})`}
      />

      <circle
        cx="200"
        cy="190"
        r="92"
        fill="white"
        fillOpacity="0.18"
      />

      <path
        d="M0 350C75 275 115 330 175 245C245 145 315 250 400 115V470H0V350Z"
        fill="white"
        fillOpacity="0.2"
      />

      <text
        x="200"
        y="405"
        textAnchor="middle"
        fill="white"
        fillOpacity="0.9"
        fontSize="13"
        fontWeight="700"
        letterSpacing="5"
      >
        YOUR SPOTLIGHT
      </text>

      <text
        x="200"
        y="445"
        textAnchor="middle"
        fill="white"
        fontSize="28"
        fontWeight="900"
      >
        {String(rank).padStart(2, "0")}
      </text>
    </svg>
  );
}

function PostImage({
  postId,
  imageUrl,
  contentRating,
  rank,
  theme,
}: {
  postId?: string;
  imageUrl?: string;
  contentRating?: "general" | "nsfw";
  rank: number;
  theme: Theme;
}) {
  function openPost() {
    if (postId) {
      window.open(`/post/${postId}`, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <div
      role={postId ? "link" : undefined}
      tabIndex={postId ? 0 : undefined}
      onClick={postId ? openPost : undefined}
      onKeyDown={
        postId
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openPost();
              }
            }
          : undefined
      }
      className={[
        "group relative overflow-hidden bg-zinc-100",
        postId ? "cursor-pointer" : "",
        "aspect-[4/4.7] rounded-[1.35rem]",
        "sm:rounded-[1.7rem]",
        rank === 1 ? "shadow-inner" : "",
      ].join(" ")}
      aria-label={postId ? `Open rank ${rank} post` : undefined}
    >
      {contentRating === "nsfw" && postId ? (
        <div className="absolute inset-0">
          <AgeGatedImage
            postId={postId}
            imageUrl={null}
            contentRating="nsfw"
            alt={`Rank ${rank} post`}
            className="h-full w-full"
          />
        </div>
      ) : imageUrl ? (
        <Image
          src={imageUrl}
          alt={`Rank ${rank} post`}
          priority
          fill
          sizes={
            rank === 1
              ? "(max-width: 640px) 46vw, 440px"
              : "(max-width: 640px) 27vw, 260px"
          }
          className="object-cover transition duration-700 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 transition duration-700 group-hover:scale-105">
          <PlaceholderArtwork rank={rank} theme={theme} />
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/10" />

      {/* Top Spotlight Badge — stays inside image */}
      {rank === 1 && (
        <div className="absolute bottom-3 left-3 rounded-full border border-white/40 bg-white/25 px-3 py-1.5 text-[9px] font-bold text-white shadow-lg backdrop-blur-xl sm:bottom-4 sm:left-4 sm:text-[10px]">
          ✦ Top spotlight
        </div>
      )}
    </div>
  );
}

function CrownBadge({ rank }: { rank: number }) {
  const badgeStyles =
    rank === 1
      ? "border-yellow-200 bg-yellow-400 text-yellow-950"
      : rank === 2
        ? "border-slate-200 bg-slate-200 text-slate-700"
        : "border-orange-200 bg-orange-400 text-orange-950";

  const placeLabel =
    rank === 1 ? "1st Place" : rank === 2 ? "2nd Place" : "3rd Place";

  return (
    <div
      className={[
        "pointer-events-none absolute -right-3 -top-5 z-40",
        "flex items-center gap-1.5",
        "rounded-full border-4 border-white",
        "px-2.5 py-1.5",
        "shadow-xl",
        "rotate-12",
        badgeStyles,
        "sm:-right-4 sm:-top-6 sm:px-3 sm:py-2",
      ].join(" ")}
    >
      <span className="text-base leading-none sm:text-xl">👑</span>

      <span className="text-[8px] font-black whitespace-nowrap sm:text-[10px]">
        {placeLabel}
      </span>
    </div>
  );
}

function RankedPostCard({
  post,
  position,
}: {
  post: RankedPost;
  position: "left" | "center" | "right";
}) {
  const isMain = position === "center";

  return (
    <article
      className={[
        "group relative min-w-0",
        "rounded-[1.7rem] border border-white/80",
        "bg-white/90 p-3 shadow-2xl backdrop-blur-2xl",
        "transition duration-500 hover:-translate-y-3",
        "sm:rounded-[2.25rem] sm:p-4",
        isMain
          ? [
              "z-20 w-[46%] scale-105",
              "shadow-fuchsia-500/30",
              "hover:scale-[1.07]",
              "border-fuchsia-200/80",
            ].join(" ")
          : position === "left"
            ? [
                "z-10 w-[27%]",
                "-rotate-6 translate-y-12",
                "shadow-violet-500/10",
                "hover:rotate-0",
              ].join(" ")
            : [
                "z-10 w-[27%]",
                "rotate-6 translate-y-12",
                "shadow-cyan-500/10",
                "hover:rotate-0",
              ].join(" "),
      ].join(" ")}
    >
      {/* Crown is positioned relative to the card, not the image */}
      <CrownBadge rank={post.rank} />

      {/* Profile Header */}
      <div
        className={[
          "flex items-center",
          "gap-2 px-1 py-2",
          "sm:gap-3 sm:px-2 sm:py-3",
        ].join(" ")}
      >
        <div
          className={[
            "shrink-0 rounded-full p-[2px]",
            isMain
              ? "h-9 w-9 bg-gradient-to-br from-fuchsia-400 via-violet-500 to-cyan-400 sm:h-12 sm:w-12"
              : position === "left"
                ? "h-7 w-7 bg-gradient-to-br from-violet-400 to-fuchsia-500 sm:h-10 sm:w-10"
                : "h-7 w-7 bg-gradient-to-br from-cyan-400 to-blue-500 sm:h-10 sm:w-10",
          ].join(" ")}
        >
          <div className="flex h-full w-full items-center justify-center rounded-full bg-zinc-100 text-[9px] font-black text-zinc-500 sm:text-xs">
            {post.handle.replace("@", "").slice(0, 1).toUpperCase()}
          </div>
        </div>

        <div className="min-w-0">
          <p
            className={[
              "truncate font-bold text-zinc-950",
              isMain ? "text-xs sm:text-base" : "text-[10px] sm:text-sm",
            ].join(" ")}
          >
            {post.handle}
          </p>

          <p className="truncate text-[8px] text-zinc-400 sm:text-xs">
            {post.time} · Worldwide
          </p>
        </div>
      </div>

      {/* Image */}
      <PostImage
        postId={post.id}
        imageUrl={post.imageUrl}
        contentRating={post.contentRating}
        rank={post.rank}
        theme={post.theme}
      />

      {/* Footer */}
      <div
        className={[
          "px-1 pb-1 sm:px-2",
          isMain ? "pt-5 sm:pt-6" : "pt-4 sm:pt-5",
        ].join(" ")}
      >
        <div className="flex items-center justify-between gap-2">
          {post.socialUrl ? (
            <a
              href={post.socialUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => {
                void fetch(`/api/posts/${post.id}/profile-click`, {
                  method: "POST",
                  keepalive: true,
                });
              }}
              aria-label={`Visit ${post.handle}'s social profile`}
              title="Visit social profile"
              className="flex h-8 w-8 items-center justify-center text-xl font-black text-cyan-600 transition hover:scale-125 hover:text-cyan-500 sm:h-9 sm:w-9 sm:text-2xl"
            >
              ↗{" "}
              <span className="ml-0.5 text-xs font-bold">
                {post.profileClickCount ?? 0}
              </span>
            </a>
          ) : (
            <span
              aria-label="No social profile link"
              title="No social profile link"
              className="flex h-8 w-8 items-center justify-center text-xl font-black text-zinc-300 sm:h-9 sm:w-9 sm:text-2xl"
            >
              ↗
            </span>
          )}

          <span
            className={[
              "shrink-0 rounded-full bg-zinc-950 font-bold text-white",
              isMain
                ? "px-3 py-1.5 text-[9px] sm:px-4 sm:py-2 sm:text-xs"
                : "px-2.5 py-1.5 text-[9px] sm:px-3 sm:text-xs",
            ].join(" ")}
          >
            #{String(post.rank).padStart(2, "0")} Ranked
          </span>
        </div>

        <p
          className={[
            "line-clamp-2 text-zinc-600",
            isMain
              ? "mt-4 text-xs leading-5 sm:text-sm sm:leading-6"
              : "mt-3 text-[10px] leading-4 sm:text-sm sm:leading-5",
          ].join(" ")}
        >
          {post.caption}
        </p>
      </div>
    </article>
  );
}

export default function RankingShowcase() {
  const [livePosts, setLivePosts] = useState<RankedPost[]>(rankedPosts);

  useEffect(() => {
    let active = true;

    fetch("/api/posts/discover", { cache: "no-store" })
      .then(async (response) =>
        response.ok ? response.json() : null,
      )
      .then(
        (
          data: {
            rankings?: Array<{
              id: string;
              handle: string;
              caption: string;
              socialUrl?: string;
              profileClickCount?: number;
              imageUrl: string | null;
              contentRating?: "general" | "nsfw";
            }>;
          } | null,
        ) => {
          if (
            !active ||
            !data?.rankings ||
            data.rankings.length === 0
          ) {
            return;
          }

          setLivePosts(
            data.rankings.slice(0, 3).map((post, index) => ({
              rank: index + 1,
              id: post.id,
              handle: `@${post.handle.replace(/^@/, "")}`,
              socialUrl: post.socialUrl ?? undefined,
              profileClickCount: post.profileClickCount ?? 0,
              time: "Today",
              caption: post.caption,
              imageUrl: post.imageUrl ?? undefined,
              contentRating: post.contentRating ?? "general",
              theme: (
                ["sunset", "violet", "ocean"] as const
              )[index],
            })),
          );
        },
      )
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  const visiblePosts = livePosts.slice(0, 3);

  if (visiblePosts.length === 0) {
    return null;
  }

  return (
    <section className="relative w-full overflow-hidden py-10 sm:py-16">
      {/* Background Atmosphere */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-200/30 blur-3xl sm:h-[600px] sm:w-[600px]" />

      {/* Soft Spotlight Behind Rank 1 */}
      <div className="pointer-events-none absolute left-1/2 top-[42%] h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-200/20 blur-3xl sm:h-[420px] sm:w-[420px]" />

      <div className="relative mx-auto flex w-full max-w-[960px] items-end justify-center gap-2 px-2 sm:gap-5 lg:gap-8">
        {/* One Post — Rank 1 Large */}
        {visiblePosts.length === 1 ? (
          <div className="w-[70%] max-w-[440px]">
            <RankedPostCard
              post={visiblePosts[0]}
              position="center"
            />
          </div>
        ) : visiblePosts.length === 2 ? (
          <>
            {/* Rank 2 — Smaller Left Card */}
            <RankedPostCard
              post={visiblePosts[1]}
              position="left"
            />

            {/* Rank 1 — Larger Center Card */}
            <RankedPostCard
              post={visiblePosts[0]}
              position="center"
            />
          </>
        ) : (
          <>
            {/* Rank 2 — Smaller Left Card */}
            <RankedPostCard
              post={visiblePosts[1]}
              position="left"
            />

            {/* Rank 1 — Larger Center Card */}
            <RankedPostCard
              post={visiblePosts[0]}
              position="center"
            />

            {/* Rank 3 — Smaller Right Card */}
            <RankedPostCard
              post={visiblePosts[2]}
              position="right"
            />
          </>
        )}
      </div>
    </section>
  );
}