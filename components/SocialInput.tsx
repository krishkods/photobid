"use client";

import {
  FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import Link from "next/link";
import ReportPostButton from "@/components/ReportPostButton";
import PostOwnerActions from "@/components/PostOwnerActions";
import DiscoverySidebar from "@/components/DiscoverySidebar";
import AgeGatedImage from "@/components/AgeGatedImage";
import SharePostButton from "@/components/SharePostButton";
import BoostBidButton from "@/components/BoostBidButton";
import BiddingWarFlare from "@/components/BiddingWarFlare";
import { trackProfileVisit } from "@/lib/track-profile-visit";
import { CATEGORIES } from "@/lib/validation";

type Post = {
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

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const POSTS_PER_PAGE = 60;

const spotlightDiagrams = [
  {
    name: "orbit",
    svg: (
      <svg
        viewBox="0 0 500 500"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        <circle cx="250" cy="250" r="170" stroke="currentColor" strokeWidth="1" />
        <circle cx="250" cy="250" r="125" stroke="currentColor" strokeWidth="1" strokeDasharray="5 8" />
        <circle cx="250" cy="250" r="75" stroke="currentColor" strokeWidth="1" />
        <circle cx="420" cy="250" r="7" fill="currentColor" />
        <circle cx="250" cy="80" r="7" fill="currentColor" />
        <circle cx="125" cy="250" r="7" fill="currentColor" />
        <path d="M250 45V455M45 250H455" stroke="currentColor" strokeWidth="1" strokeDasharray="3 7" />
      </svg>
    ),
  },
  {
    name: "technical",
    svg: (
      <svg
        viewBox="0 0 500 500"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        <rect x="90" y="90" width="320" height="320" rx="24" stroke="currentColor" strokeWidth="1" />
        <rect x="135" y="135" width="230" height="230" rx="16" stroke="currentColor" strokeWidth="1" strokeDasharray="5 8" />
        <path d="M90 170H410M90 250H410M90 330H410M170 90V410M250 90V410M330 90V410" stroke="currentColor" strokeWidth="0.8" />
        <circle cx="250" cy="250" r="30" stroke="currentColor" strokeWidth="2" />
        <path d="M250 205V175M250 295V325M205 250H175M295 250H325" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    name: "waves",
    svg: (
      <svg
        viewBox="0 0 500 500"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        {Array.from({ length: 9 }).map((_, index) => (
          <path
            key={index}
            d={`M0 ${100 + index * 35} Q125 ${
              20 + index * 35
            } 250 ${100 + index * 35} T500 ${100 + index * 35}`}
            stroke="currentColor"
            strokeWidth="1.2"
          />
        ))}
      </svg>
    ),
  },
  {
    name: "geometry",
    svg: (
      <svg
        viewBox="0 0 500 500"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M250 45L455 375H45L250 45Z"
          stroke="currentColor"
          strokeWidth="1.5"
        />

        <path
          d="M250 120L380 330H120L250 120Z"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="5 8"
        />

        <circle cx="250" cy="250" r="100" stroke="currentColor" strokeWidth="1" />

        <path
          d="M45 250H455M250 45V455"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="3 7"
        />
      </svg>
    ),
  },
  {
    name: "constellation",
    svg: (
      <svg
        viewBox="0 0 500 500"
        fill="none"
        className="h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M70 110L180 190L310 90L420 220L330 370L170 340L70 110Z"
          stroke="currentColor"
          strokeWidth="1"
        />

        <path
          d="M180 190L170 340M310 90L330 370M70 110L420 220"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 8"
        />

        {[
          [70, 110],
          [180, 190],
          [310, 90],
          [420, 220],
          [330, 370],
          [170, 340],
        ].map(([cx, cy], index) => (
          <circle
            key={index}
            cx={cx}
            cy={cy}
            r="7"
            fill="currentColor"
          />
        ))}
      </svg>
    ),
  },
];

export default function SocialInput() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [ranking, setRanking] = useState<"all-time" | "today" | "visits" | "today-visits">("all-time");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState<Post[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);


  const load = useCallback(async () => {
    setLoading(true);

    try {
      const categoryQuery = selectedCategory !== "all" ? `&category=${encodeURIComponent(selectedCategory)}` : "";
      const response = await fetch(
        `/api/posts?page=${page}&q=${encodeURIComponent(query)}&ranking=${ranking}${categoryQuery}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setPosts(data.posts);
      setTotal(data.total);
    } catch (error) {
      console.error(
        error instanceof Error
          ? error.message
          : "Could not load posts."
      );
    } finally {
      setLoading(false);
    }
  }, [page, query, ranking, selectedCategory]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);



  const pageCount = Math.max(
    1,
    Math.ceil(total / POSTS_PER_PAGE)
  );

  return (
    <section className="relative z-10 mx-auto w-full max-w-7xl px-3 pb-16 sm:px-5 sm:pb-24 lg:px-10">

      <style jsx>{`
        .scrollbar-none {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-none::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {/* Ambient Section Glow */}

      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-fuchsia-400/10 blur-[130px] dark:bg-fuchsia-700/10" />

      {/* Search */}

      <div className="relative mb-10 sm:mb-14 lg:mb-16">

        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

          {/* <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-fuchsia-500">
              Explore the internet
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
              Find your people.
            </h2>

            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Discover what the world is sharing.
            </p>
          </div> */}

          <span className="text-xs font-medium text-zinc-400">
            {total} active posts
          </span>

        </div>

        <form
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            setPage(1);
            setQuery(search.replace(/^@/, ""));
          }}
          className="group mx-auto flex w-full min-w-0 items-center gap-1.5 rounded-2xl border border-zinc-200/80 bg-white/85 p-1.5 shadow-sm backdrop-blur-xl transition focus-within:border-fuchsia-400 focus-within:shadow-lg focus-within:shadow-fuchsia-500/5 sm:gap-2 sm:p-2 dark:border-white/10 dark:bg-white/[0.04]"
        >

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-base text-zinc-500 sm:h-11 sm:w-11 sm:text-lg dark:bg-white/[0.06] dark:text-zinc-300">
            ⌕
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by @handle..."
            className="min-w-0 w-full bg-transparent px-1 text-xs outline-none placeholder:text-zinc-400 sm:px-0 sm:text-sm"
          />

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setQuery("");
                setPage(1);
              }}
              className="px-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            >
              ×
            </button>
          )}

          <button
            type="submit"
            className="shrink-0 rounded-xl bg-zinc-950 px-3 py-2.5 text-[11px] font-bold text-white transition hover:bg-fuchsia-500 sm:px-4 sm:py-3 sm:text-xs dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Search
          </button>

        </form>

       {/* Discovery controls */}
<div className="mt-4 space-y-3 sm:mt-5 sm:space-y-4">

  {/* Ranking selector */}
  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">

    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fuchsia-500/10 text-sm text-fuchsia-500">
        ✦
      </span>

      <div>
        <p className="text-xs font-black tracking-tight text-zinc-900 dark:text-white">
          Explore rankings
        </p>
        <p className="text-[10px] text-zinc-400">
          Discover what's getting attention
        </p>
      </div>
    </div>

    <span className="hidden text-[10px] font-bold uppercase tracking-widest text-zinc-400 sm:block">
      Sort by
    </span>
  </div>

  <div
    className="scrollbar-none mx-auto flex w-full max-w-full gap-1 overflow-x-auto rounded-2xl border border-zinc-200/80 bg-zinc-100/70 p-1 snap-x snap-mandatory dark:border-white/[0.08] dark:bg-white/[0.035]"
    aria-label="Ranking period"
  >
    {[
      { id: "all-time", label: "All-time", icon: "♛" },
      { id: "today", label: "Today", icon: "◷" },
      { id: "visits", label: "Attention", icon: "◉" },
      { id: "today-visits", label: "Trending", icon: "↗" },
    ].map((item) => (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          setRanking(
            item.id as
              | "all-time"
              | "today"
              | "visits"
              | "today-visits"
          );
          setPage(1);
        }}
        className={`group flex min-w-[118px] flex-1 snap-start items-center justify-center gap-1.5 rounded-xl px-2.5 py-2.5 text-[10px] font-extrabold transition-all duration-300 sm:min-w-0 sm:px-3 sm:text-[11px] ${
          ranking === item.id
            ? "bg-white text-zinc-950 shadow-sm ring-1 ring-zinc-200/60 dark:bg-white/[0.13] dark:text-white dark:ring-white/[0.08]"
            : "text-zinc-500 hover:bg-white/60 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-white/[0.06] dark:hover:text-white"
        }`}
      >
        <span
          className={`text-xs transition-transform group-hover:scale-110 ${
            ranking === item.id ? "text-fuchsia-500" : ""
          }`}
        >
          {item.icon}
        </span>

        {item.label}
      </button>
    ))}
  </div>

  {/* Categories */}
  <div className="space-y-2.5">
    <div className="flex items-center justify-between">
      <span className="text-[10px] font-black uppercase tracking-[0.16em] text-zinc-400">
        Browse categories
      </span>

      <span className="text-[10px] text-zinc-400">
        {selectedCategory === "all"
          ? "Everything"
          : selectedCategory}
      </span>
    </div>

    <div
      className="scrollbar-none mx-auto flex items-center justify-start gap-2 overflow-x-auto pb-1 snap-x snap-mandatory"
      aria-label="Filter by category"
    >
      {/* All categories */}
      <button
        type="button"
        onClick={() => {
          setSelectedCategory("all");
          setPage(1);
        }}
        className={`flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-[11px] font-extrabold transition-all duration-300 ${
          selectedCategory === "all"
            ? "border-fuchsia-500 bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/20"
            : "border-zinc-200 bg-white/70 text-zinc-500 hover:border-fuchsia-300 hover:text-fuchsia-500 dark:border-white/[0.09] dark:bg-white/[0.035] dark:text-zinc-400 dark:hover:border-fuchsia-500/40 dark:hover:text-fuchsia-400"
        }`}
      >
        <span>✦</span>
        All
      </button>

      {CATEGORIES.map((cat) => (
        <button
          key={cat}
          type="button"
          onClick={() => {
            setSelectedCategory(cat);
            setPage(1);
          }}
          className={`shrink-0 rounded-full border px-4 py-2 text-[11px] font-extrabold transition-all duration-300 ${
            selectedCategory === cat
              ? "border-fuchsia-500 bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/20"
              : "border-zinc-200 bg-white/70 text-zinc-500 hover:border-fuchsia-300 hover:text-fuchsia-500 dark:border-white/[0.09] dark:bg-white/[0.035] dark:text-zinc-400 dark:hover:border-fuchsia-500/40 dark:hover:text-fuchsia-400"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  </div>

</div>

        {query && (
          <p className="mt-3 text-xs text-zinc-400">
            Showing results for{" "}
            <span className="font-semibold text-fuchsia-500">
              @{query}
            </span>
          </p>
        )}

      </div>

      {/* Gallery + Leaderboard */}

      <div
        id="gallery"
        className="grid gap-7 md:gap-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-10"
      >

        {/* Gallery */}

        <div className="relative">
  {/* ================= HEADER ================= */}
  <div className="mb-6 flex flex-col justify-between gap-3 sm:mb-8 sm:flex-row sm:items-end">
    <div>
      <div className="mb-3 flex items-center gap-2">
        <span className="h-2 w-2 animate-pulse rounded-full bg-fuchsia-500" />

        <p className="text-[10px] font-black uppercase tracking-[0.25em] text-fuchsia-500">
          Live rankings
        </p>
      </div>

      <h2 className="text-[2rem] font-black leading-none tracking-[-0.05em] sm:text-4xl">
        The spotlight<span className="text-fuchsia-500">.</span>
      </h2>

      <p className="mt-2 max-w-md text-xs leading-5 text-zinc-500 sm:text-sm sm:leading-6 dark:text-zinc-400">
        Discover the images making waves across the community.
      </p>
    </div>

    <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-200/70 bg-emerald-50/70 px-3 py-2 text-[10px] font-bold text-emerald-600 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-400">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
      Updated live
    </div>
  </div>

  {/* ================= LOADING STATE ================= */}
  {loading ? (
    <div className="mx-auto grid w-full max-w-[760px] grid-cols-1 gap-4 sm:gap-5 md:max-w-none md:grid-cols-2 md:gap-6">
      {[1, 2, 3, 4].map((item) => (
        <div
          key={item}
          className="overflow-hidden rounded-[1.5rem] border border-zinc-200/70 bg-white/70 sm:rounded-[2rem] dark:border-white/[0.08] dark:bg-white/[0.035]"
        >
          <div className="h-[280px] animate-pulse bg-zinc-200 sm:h-[380px] dark:bg-white/[0.06]" />

          <div className="space-y-4 p-5">
            <div className="h-4 w-1/3 animate-pulse rounded-full bg-zinc-200 dark:bg-white/[0.08]" />

            <div className="h-3 w-full animate-pulse rounded-full bg-zinc-200 dark:bg-white/[0.08]" />

            <div className="h-3 w-2/3 animate-pulse rounded-full bg-zinc-200 dark:bg-white/[0.08]" />

            <div className="h-14 animate-pulse rounded-2xl bg-zinc-200 dark:bg-white/[0.08]" />
          </div>
        </div>
      ))}
    </div>
  ) : posts.length > 0 ? (
    /* ================= HORIZONTAL CARD GRID ================= */
    <div className="mx-auto grid w-full max-w-[760px] grid-cols-1 gap-4 sm:gap-5 md:max-w-none md:grid-cols-2 md:gap-6">
      {posts.map((post, index) => {
        const rank = (page - 1) * POSTS_PER_PAGE + index + 1;

        return (
          <article
            key={post.id}
            className="group relative flex w-full min-w-0 flex-col overflow-hidden rounded-[1.5rem] border border-zinc-200/70 bg-white/90 shadow-sm backdrop-blur-xl transition-all duration-500 hover:-translate-y-1 hover:border-fuchsia-300 hover:shadow-2xl hover:shadow-fuchsia-500/[0.08] sm:rounded-[2rem] dark:border-white/[0.08] dark:bg-white/[0.035] dark:hover:border-fuchsia-500/30"
          >
            {/* ================= IMAGE SECTION ================= */}
          {/* ================= IMAGE SECTION ================= */}
<div className="relative mx-auto flex min-h-[220px] w-full items-center justify-center overflow-hidden bg-zinc-100 p-2 dark:bg-zinc-900 sm:min-h-[300px] sm:p-4 md:min-h-[380px] md:p-6">
  {/* Random Decorative SVG Diagram */}
  <div
    className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 text-fuchsia-500/[0.13] transition duration-700 sm:p-6 group-hover:rotate-6 group-hover:scale-110"
    style={{
      transform: `rotate(${(index % 5) * 4 - 8}deg)`,
    }}
  >
    {spotlightDiagrams[index % spotlightDiagrams.length].svg}
  </div>

  {/* Secondary Decorative Ring */}
  <div className="pointer-events-none absolute left-1/2 top-1/2 h-[75%] w-[75%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-fuchsia-500/[0.08]" />

  {/* Rank Badge */}
  <div className="absolute left-2 top-2 z-20 flex items-center gap-1 rounded-full border border-white/20 bg-black/65 px-2 py-1 text-white shadow-lg backdrop-blur-xl sm:left-3 sm:top-3 sm:gap-1.5 sm:px-2.5 sm:py-1.5 md:left-4 md:top-4 md:gap-2 md:px-3 md:py-2">
    <span className="text-[8px] font-bold uppercase tracking-[0.14em] text-white/60 sm:text-[9px] md:text-[9px] md:tracking-[0.18em]">
      Rank
    </span>

    <span className="text-xs font-black text-fuchsia-300 sm:text-sm">
      #{rank}
    </span>
  </div>

  {/* Bid Badge */}
  <div className="absolute right-2 top-2 z-20 rounded-full bg-white/95 px-2 py-1.5 text-[8px] font-black text-fuchsia-600 shadow-lg backdrop-blur-xl sm:right-3 sm:top-3 sm:px-3 sm:py-2 sm:text-[10px] md:right-4 md:top-4 dark:bg-zinc-950/90 dark:text-fuchsia-300">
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
        <span>{post.profileClickCount} visit{post.profileClickCount === 1 ? "" : "s"}</span>
      </div>
    )}
  </div>
</div>

            {/* ================= CARD CONTENT ================= */}
            <div className="relative flex flex-1 flex-col p-4 sm:p-5 md:p-6">
              {/* Decorative SVG */}
              <svg
                className="pointer-events-none absolute bottom-0 right-0 h-28 w-28 text-fuchsia-500/[0.05]"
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

              {/* Creator Section */}
              <div className="relative flex flex-wrap items-center justify-between gap-3 sm:gap-3">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-600 text-xs font-black text-white shadow-lg shadow-fuchsia-500/20 sm:h-11 sm:w-11 sm:text-sm">
                    {post.handle?.slice(0, 1)?.toUpperCase() || "U"}
                  </div>

                  <div className="min-w-0">
                    <Link href={`/post/${post.id}`} target="_blank" rel="noreferrer" className="block max-w-[120px] truncate text-xs font-black tracking-tight text-zinc-950 hover:text-fuchsia-500 dark:text-white sm:max-w-[180px] sm:text-sm">
                      @{post.handle || "anonymous"}
                    </Link>

                    <p className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.1em] text-zinc-400 sm:text-[10px] sm:tracking-[0.15em]">
                      Featured creator
                    </p>
                  </div>
                </div>

                {/* Action buttons (Share & Social link) */}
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
                      onClick={() => {
                        const isNew = trackProfileVisit(post.id);
                        if (isNew) {
                          setPosts((prev) =>
                            prev.map((p) =>
                              p.id === post.id
                                ? { ...p, profileClickCount: (p.profileClickCount ?? 0) + 1 }
                                : p
                            )
                          );
                        }
                      }}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 transition hover:border-fuchsia-400 hover:bg-fuchsia-50 hover:text-fuchsia-500 dark:border-white/10 dark:text-zinc-400 dark:hover:bg-fuchsia-500/10 sm:h-10 sm:w-10"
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
              <div className="relative mt-4 rounded-2xl border border-fuchsia-100 bg-fuchsia-50/70 p-3.5 dark:border-fuchsia-500/10 dark:bg-fuchsia-500/[0.06] sm:mt-4 sm:p-4 md:mt-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-fuchsia-500">
                      Current bid
                    </p>

                    <p className="mt-1 text-xl font-black tracking-tight text-zinc-950 sm:text-2xl dark:text-white">
                      {money.format(post.bid)}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    {(post.boostCount || 0) > 0 && (
                      <BiddingWarFlare boostCount={post.boostCount} size="sm" />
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

              {/* Actions */}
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
                      onChanged={load}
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
      })}
    </div>
  ) : (
    /* ================= EMPTY STATE ================= */
    <div className="relative overflow-hidden rounded-[2rem] border border-dashed border-zinc-300 px-6 py-20 text-center dark:border-white/15">
      <svg
        className="mx-auto h-16 w-16 text-fuchsia-500/30"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="25"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />

        <path
          d="M32 18V46M18 32H46"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <h3 className="mt-5 text-lg font-black tracking-tight">
        Nothing here yet<span className="text-fuchsia-500">.</span>
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-zinc-500">
        Be the first creator to claim the spotlight and share something
        unforgettable.
      </p>
    </div>
  )}

  {/* ================= PAGINATION ================= */}
  <div className="mt-7 flex items-center justify-between gap-2 border-t border-zinc-200/70 pt-5 dark:border-white/10 sm:mt-8 sm:pt-6">
    <button
      onClick={() => setPage((p) => Math.max(1, p - 1))}
      disabled={page === 1 || loading}
      className="group flex min-w-0 items-center justify-center gap-1.5 rounded-full border border-zinc-200 px-3 py-2.5 text-[11px] font-bold transition hover:border-fuchsia-400 hover:text-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-30 sm:gap-2 sm:px-4 sm:text-xs dark:border-white/10"
    >
      <span className="transition-transform group-hover:-translate-x-0.5">
        ←
      </span>

      Previous
    </button>

    <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-2 text-[11px] font-bold text-zinc-500 sm:gap-2 sm:px-4 sm:text-xs dark:bg-white/[0.05] dark:text-zinc-400">
      <span className="text-fuchsia-500">{page}</span>
      <span>/</span>
      <span>{pageCount}</span>
    </div>

    <button
      onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
      disabled={page === pageCount || loading}
      className="group flex min-w-0 items-center justify-center gap-1.5 rounded-full border border-zinc-200 px-3 py-2.5 text-[11px] font-bold transition hover:border-fuchsia-400 hover:text-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-30 sm:gap-2 sm:px-4 sm:text-xs dark:border-white/10"
    >
      Next

      <span className="transition-transform group-hover:translate-x-0.5">
        →
      </span>
    </button>
  </div>
</div>

        <DiscoverySidebar />

      </div>

    </section>
  );
}
