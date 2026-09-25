"use client";

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import ReportPostButton from "@/components/ReportPostButton";
import PostOwnerActions from "@/components/PostOwnerActions";
import DiscoverySidebar from "@/components/DiscoverySidebar";
import { compressImage } from "@/lib/image-compression";
import AgeGatedImage from "@/components/AgeGatedImage";
import SharePostButton from "@/components/SharePostButton";
import BoostBidButton from "@/components/BoostBidButton";
import BiddingWarFlare from "@/components/BiddingWarFlare";
import { trackProfileVisit } from "@/lib/track-profile-visit";
import { CATEGORIES, type PostCategory } from "@/lib/validation";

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

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [handle, setHandle] = useState("");
  const [socialUrl, setSocialUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [uploadCategory, setUploadCategory] = useState<PostCategory>("Creators");
  const [contentRating, setContentRating] = useState<"general" | "nsfw">("general");
  const [nsfwConfirmed, setNsfwConfirmed] = useState(false);
  const [bid, setBid] = useState("5");
  const [expectedRank, setExpectedRank] = useState<number | null>(null);
  const [rankLoading, setRankLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState<number | null>(null);
  const compressionRequest = useRef(0);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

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
      setNotice(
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

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => setAuthenticated(response.ok))
      .catch(() => setAuthenticated(false));
  }, []);

  useEffect(() => {
    const bidValue = Number(bid);
    if (!/^\d+(?:\.\d{1,2})?$/.test(bid) || !Number.isFinite(bidValue) || bidValue < 1.01) {
      window.setTimeout(() => {
        setExpectedRank(null);
        setRankLoading(false);
      }, 0);
      return;
    }
    const timer = window.setTimeout(() => {
      setRankLoading(true);
      fetch(`/api/posts/rank?bid=${encodeURIComponent(bid)}`)
        .then(async (response) => response.ok ? response.json() : null)
        .then((data) => setExpectedRank(typeof data?.rank === "number" ? data.rank : null))
        .catch(() => setExpectedRank(null))
        .finally(() => setRankLoading(false));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [bid]);

  async function selectImage(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const requestId = compressionRequest.current + 1;
    compressionRequest.current = requestId;
    const selected = event.target.files?.[0] ?? null;

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFile(null);
    setPreview(null);
    setNotice("");

    if (!selected) {
      setCompressionProgress(null);
      return;
    }

    setCompressionProgress(0);

    try {
      const prepared = await compressImage(
        selected,
        (progress) => {
          if (compressionRequest.current === requestId) {
            setCompressionProgress(progress);
          }
        },
      );
      if (compressionRequest.current !== requestId) return;
      setFile(prepared);
      setPreview(URL.createObjectURL(prepared));
    } catch (error) {
      if (compressionRequest.current !== requestId) return;
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not prepare this image."
      );
    } finally {
      if (compressionRequest.current === requestId) {
        setCompressionProgress(null);
      }
    }
  }

  async function publish() {
    if (authenticated !== true) {
      setShowAuthPrompt(true);
      return;
    }
    if (!file || !handle.trim() || !bid) {
      setNotice("Add a photo, social handle, and bid greater than $1.00.");
      return;
    }
    if (contentRating === "nsfw" && !nsfwConfirmed) {
      setNotice("Confirm that your NSFW upload is legal, adult-only, and policy-compliant.");
      return;
    }

    const bidValue = Number(bid);

    if (
      !/^\d+(?:\.\d{1,2})?$/.test(bid) ||
      !Number.isFinite(bidValue) ||
      bidValue < 1.01
    ) {
      setNotice("Enter a bid of at least $1.01 with no more than two decimal places.");
      return;
    }

    setPublishing(true);
    setNotice("");

    try {
      const uploadResponse = await fetch("/api/uploads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contentType: file.type,
          size: file.size,
        }),
      });

      const upload = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(upload.error);
      }

      const s3Response = await fetch(
        upload.uploadUrl,
        {
          method: "PUT",
          headers: {
            "Content-Type": file.type,
          },
          body: file,
        }
      );

      if (!s3Response.ok) {
        throw new Error(
          "Image upload failed. Check the S3 bucket CORS policy."
        );
      }

      const checkoutResponse = await fetch("/api/payments/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          handle,
          socialUrl,
          caption,
          category: uploadCategory,
          bid,
          uploadToken: upload.uploadToken,
          contentRating,
          nsfwConfirmed,
        }),
      });

      const checkout = await checkoutResponse.json() as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!checkoutResponse.ok || !checkout.checkoutUrl) {
        throw new Error(checkout.error || "Could not start secure checkout.");
      }

      window.location.assign(checkout.checkoutUrl);
      return;
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not publish post."
      );
    } finally {
      setPublishing(false);
    }
  }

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

      {/* Create Post Studio */}

      <div
        id="create"
        className="relative mt-16 scroll-mt-20 overflow-hidden rounded-[1.5rem] border border-zinc-200/80 bg-white/85 p-4 shadow-sm backdrop-blur-xl sm:mt-20 sm:rounded-[2rem] sm:p-7 md:p-10 dark:border-white/10 dark:bg-white/[0.035]"
      >

        {/* Studio Glow */}

        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-fuchsia-400/10 blur-[100px]" />

        <div className="relative">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>

              <div className="mb-3 flex items-center gap-2">

                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fuchsia-500 text-xs text-white">
                  ✦
                </span>

                <p className="text-[10px] font-black uppercase tracking-[0.22em] text-fuchsia-500">
                  Creator studio
                </p>

              </div>

              <h2 className="text-[2rem] font-black leading-none tracking-[-0.05em] sm:text-4xl">
                Claim your spotlight.
              </h2>

              <p className="mt-3 max-w-md text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                Publish a moment. Set your bid.
                Let the gallery decide how high you climb.
              </p>

            </div>

          </div>

          {/* Form */}

          <div className="mt-6 grid min-w-0 gap-5 sm:mt-10 sm:gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">

            {/* Image Upload */}

            <div>

              <label className="mb-3 block text-xs font-bold">
                Your visual
              </label>

              <label
                htmlFor="image-upload"
                className="group relative flex aspect-[4/3] min-h-[210px] w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 transition hover:border-fuchsia-400 active:scale-[0.995] sm:min-h-0 sm:rounded-3xl dark:border-white/15 dark:bg-white/[0.02]"
              >

                {preview ? (

                  <>
                    <img
                      src={preview}
                      alt="Upload preview"
                      className="absolute inset-0 h-full w-full object-contain bg-zinc-100 p-1 transition duration-500 group-hover:scale-[1.02] sm:object-cover sm:p-0 dark:bg-zinc-950"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 transition sm:bg-black/0 sm:group-hover:bg-black/30">

                      <span className="rounded-full bg-white/95 px-4 py-2.5 text-[11px] font-bold text-zinc-900 shadow-xl transition sm:px-5 sm:py-3 sm:text-xs sm:opacity-0 sm:group-hover:opacity-100">
                        Change image
                      </span>

                    </div>
                  </>

                ) : (

                  <div className="w-full px-4 text-center sm:px-6">

                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500/10 to-cyan-500/10 text-xl transition group-hover:scale-110 sm:h-16 sm:w-16 sm:text-2xl">
                      ⌁
                    </div>

                    <p className="mt-4 text-sm font-bold sm:mt-5">
                      Drop your moment here
                    </p>

                    <p className="mt-2 text-[11px] leading-5 text-zinc-400 sm:text-xs">
                      PNG, JPG or WEBP
                    </p>

                    <p className="mt-3 text-[9px] font-medium uppercase tracking-[0.16em] text-fuchsia-500 sm:mt-4 sm:text-[10px] sm:tracking-widest">
                      Browse files ↗
                    </p>

                  </div>

                )}

              </label>

              <input
                id="image-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => { void selectImage(event); }}
                className="hidden"
              />

              <p className="mt-3 text-[10px] leading-5 text-zinc-400 sm:text-[10px]">
                Recommended: a high-quality image that represents you.
              </p>
              <p className="mt-2 text-[10px] leading-5 text-zinc-500 sm:leading-5">
                By uploading, you agree to our <Link href="/terms" className="underline hover:text-fuchsia-500">Terms</Link>, <Link href="/content-policy" className="underline hover:text-fuchsia-500">Content Policy</Link>, <Link href="/community-guidelines" className="underline hover:text-fuchsia-500">Community Guidelines</Link>, and <Link href="/privacy" className="underline hover:text-fuchsia-500">Privacy Policy</Link>.
              </p>

              {compressionProgress !== null && (
                <div className="mt-4 rounded-xl border border-fuchsia-100/80 bg-fuchsia-50/50 p-3 dark:border-fuchsia-500/10 dark:bg-fuchsia-500/[0.04]" aria-live="polite">
                  <div className="mb-2 flex items-center justify-between gap-3 text-[9px] font-bold uppercase tracking-[0.12em] text-fuchsia-500 sm:text-[10px] sm:tracking-widest">
                    <span>Optimizing image</span>
                    <span>{Math.round(compressionProgress)}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-fuchsia-500 transition-[width] duration-150"
                      style={{ width: `${compressionProgress}%` }}
                    />
                  </div>
                </div>
              )}

            </div>

            {/* Details */}

            <div className="flex min-w-0 flex-col gap-5">

              {/* Handle */}

              <div>

                <label className="mb-2 block text-xs font-bold">
                  Social handle
                </label>

                <div className="flex min-w-0 items-center rounded-2xl border border-zinc-200 bg-white px-3 transition focus-within:border-fuchsia-400 sm:px-4 dark:border-white/10 dark:bg-white/[0.025]">

                  <span className="text-sm text-zinc-400">
                    @
                  </span>

                  <input
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="yourhandle"
                    className="min-w-0 w-full bg-transparent px-2 py-3.5 text-sm outline-none placeholder:text-zinc-400 sm:py-4"
                  />

                </div>

                <input value={socialUrl} onChange={(event) => setSocialUrl(event.target.value)} type="url" placeholder="https://social.example/yourhandle" className="mt-2 w-full min-w-0 max-w-full rounded-2xl border border-zinc-200 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-fuchsia-400 sm:px-4 dark:border-white/10 dark:bg-white/[0.025]" aria-label="Social media profile link" />

              </div>

              {/* Caption */}

              <div>

                <div className="mb-2 flex items-center justify-between">

                  <label className="text-xs font-bold">
                    Caption <span className="font-normal text-zinc-400">(optional)</span>
                  </label>

                  <span className="text-[10px] text-zinc-400">
                    {caption.length}/500
                  </span>

                </div>

                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder="What's on your mind?"
                  className="w-full resize-none rounded-2xl border border-zinc-200 bg-white p-3.5 text-sm leading-6 outline-none transition placeholder:text-zinc-400 focus:border-fuchsia-400 sm:p-4 dark:border-white/10 dark:bg-white/[0.025]"
                />

              </div>

              {/* Category */}
              <div>
                <label className="mb-2 block text-xs font-bold">
                  Category
                </label>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setUploadCategory(cat)}
                      className={`min-w-0 rounded-xl border px-2 py-2.5 text-center text-[10px] font-bold leading-tight transition sm:px-3 sm:py-2.5 sm:text-xs ${
                        uploadCategory === cat
                          ? "border-fuchsia-500 bg-fuchsia-50 text-fuchsia-600 shadow-sm dark:bg-fuchsia-500/10 dark:text-fuchsia-300"
                          : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-white/10 dark:bg-white/[0.025] dark:text-zinc-400 dark:hover:text-white"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bid */}

              <div>

                <label className="mb-2 block text-xs font-bold">
                  Your opening bid
                </label>

                <div className="flex min-w-0 items-center rounded-2xl border border-zinc-200 bg-white px-3 transition focus-within:border-fuchsia-400 sm:px-4 dark:border-white/10 dark:bg-white/[0.025]">

                  <span className="text-lg font-bold text-zinc-400">
                    $
                  </span>

                  <input
                    type="number"
                    min="1.01"
                    step="0.01"
                    value={bid}
                    onChange={(e) => setBid(e.target.value)}
                    className="min-w-0 w-full bg-transparent px-2 py-3.5 text-lg font-black outline-none sm:px-3 sm:py-4"
                    aria-label="Bid amount"
                  />

                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    USD
                  </span>

                </div>

                <p className="mt-2 text-[10px] text-zinc-400">
                  Minimum bid $1.01. Higher bids receive higher positions in the gallery.
                </p>

                <p className="mt-2 inline-flex rounded-full bg-fuchsia-50 px-3 py-1.5 text-xs font-bold text-fuchsia-600 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
                  {rankLoading ? "Calculating expected rank…" : expectedRank ? `Expected rank: #${expectedRank}` : "Enter a valid bid to estimate rank."}
                </p>

              </div>

              <fieldset>
                <legend className="mb-2 block text-xs font-bold">Content rating</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(["general", "nsfw"] as const).map((rating) => (
                    <label key={rating} className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-xs font-bold ${contentRating === rating ? "border-fuchsia-400 bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/10 dark:text-fuchsia-300" : "border-zinc-200 dark:border-white/10"}`}>
                      <input type="radio" name="content-rating" value={rating} checked={contentRating === rating} onChange={() => { setContentRating(rating); if (rating === "general") setNsfwConfirmed(false); }} className="sr-only" />
                      {rating === "general" ? "General" : "NSFW / 18+"}
                    </label>
                  ))}
                </div>
                {contentRating === "nsfw" && (
                  <label className="mt-3 flex gap-2 text-xs leading-5 text-zinc-500">
                    <input type="checkbox" checked={nsfwConfirmed} onChange={(event) => setNsfwConfirmed(event.target.checked)} className="mt-1" />
                    I confirm this content is legal, intended for adults, and complies with Photobid policies.
                  </label>
                )}
              </fieldset>

              {/* Publish */}

              <button
                onClick={publish}
                disabled={publishing || compressionProgress !== null || (contentRating === "nsfw" && !nsfwConfirmed)}
                className="group mt-auto flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-950 px-4 py-3.5 text-xs font-bold text-white shadow-xl shadow-zinc-950/10 transition hover:-translate-y-0.5 hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-60 sm:gap-3 sm:py-4 sm:text-sm dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >

                {publishing ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white dark:border-zinc-900/30 dark:border-t-zinc-900" />
                    {compressionProgress !== null
                      ? "Preparing your image..."
                      : "Uploading your moment..."}
                  </>
                ) : (
                  <>
                    Publish to the spotlight
                    <span className="transition group-hover:translate-x-1">
                      ↗
                    </span>
                  </>
                )}

              </button>

              <p className="mt-2 text-center text-[11px] leading-relaxed text-zinc-400">
                By publishing, you agree to our{" "}
                <Link href="/terms" target="_blank" className="font-semibold text-zinc-600 underline hover:text-fuchsia-500 dark:text-zinc-300">
                  Terms
                </Link>{" "}
                &{" "}
                <Link href="/privacy" target="_blank" className="font-semibold text-zinc-600 underline hover:text-fuchsia-500 dark:text-zinc-300">
                  Privacy
                </Link>. All bids & boosts are immediate, final, and non-refundable.
              </p>

            </div>

          </div>

          {/* Notice */}

          {notice && (
            <div className="mt-6 rounded-2xl border border-fuchsia-200 bg-fuchsia-50 px-4 py-3 text-sm text-fuchsia-700 dark:border-fuchsia-500/20 dark:bg-fuchsia-500/5 dark:text-fuchsia-300">
              {notice}
            </div>
          )}

        </div>

      </div>

      {showAuthPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-zinc-950/45 p-3 backdrop-blur-sm sm:p-5" role="dialog" aria-modal="true" aria-labelledby="auth-prompt-title">
          <div className="my-auto w-full max-w-md rounded-[1.5rem] border border-white/60 bg-white p-5 shadow-2xl sm:rounded-[2rem] sm:p-8 dark:border-white/10 dark:bg-zinc-900">
            <button type="button" onClick={() => setShowAuthPrompt(false)} className="float-right -mr-1 -mt-1 h-8 w-8 rounded-full text-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white" aria-label="Close">×</button>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-500">Almost there</p>
            <h2 id="auth-prompt-title" className="mt-3 text-3xl font-black tracking-[-0.05em]">Sign in to publish</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-500 dark:text-zinc-400">Create an account or log in to publish your post. We’ll bring you straight back to this form afterwards.</p>
            <div className="mt-6 grid grid-cols-1 gap-2.5 sm:mt-7 sm:grid-cols-2 sm:gap-3">
              <Link href="/signup?next=%2F%23create" className="flex-1 rounded-full bg-zinc-950 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-fuchsia-500 dark:bg-white dark:text-zinc-950">Create account</Link>
              <Link href="/login?next=%2F%23create" className="flex-1 rounded-full border border-zinc-200 px-5 py-3 text-center text-sm font-bold transition hover:border-fuchsia-400 dark:border-white/15">Log in</Link>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
