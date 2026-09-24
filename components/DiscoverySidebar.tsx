"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import SharePostButton from "@/components/SharePostButton";
import { trackProfileVisit } from "@/lib/track-profile-visit";

type DiscoveryPost = {
  id: string;
  handle: string;
  socialUrl?: string;
  profileClickCount?: number;
  imageUrl: string | null;
  bid: number;
};

type LeaderboardTab = "today-bid" | "all-visits" | "today-visits";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const tabs: {
  id: LeaderboardTab;
  label: string;
  icon: string;
  description: string;
}[] = [
  {
    id: "today-bid",
    label: "Today's bids",
    icon: "↗",
    description: "Highest active bids today",
  },
  {
    id: "all-visits",
    label: "All-time",
    icon: "◉",
    description: "Most profile attention overall",
  },
  {
    id: "today-visits",
    label: "Trending",
    icon: "✦",
    description: "Most profile attention today",
  },
];

function getInitials(handle: string) {
  return handle.slice(0, 2).toUpperCase();
}

function PostList({
  posts,
  ranked,
  metric,
}: {
  posts: DiscoveryPost[];
  ranked?: boolean;
  metric: "bid" | "visits";
}) {
  if (!posts.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-xl dark:bg-white/5">
          ✦
        </div>
        <p className="text-sm font-bold text-zinc-600 dark:text-zinc-300">
          Nothing here yet
        </p>
        <p className="mt-1 text-xs text-zinc-400">
          The leaderboard is waiting for its next star.
        </p>
      </div>
    );
  }

  function recordClick(postId: string) {
    trackProfileVisit(postId);
  }

  return (
    <ol className="space-y-2">
      {posts.map((post, index) => {
        const visits = post.profileClickCount ?? 0;
        const isTopThree = ranked && index < 3;

        return (
          <li key={post.id}>
            <div
              className={[
                "group relative flex items-center gap-3 rounded-2xl p-2.5",
                "border border-transparent transition-all duration-300",
                "hover:border-fuchsia-200/70 hover:bg-fuchsia-50/60",
                "dark:hover:border-fuchsia-500/15 dark:hover:bg-fuchsia-500/[0.06]",
                isTopThree
                  ? "bg-zinc-50/80 dark:bg-white/[0.025]"
                  : "",
              ].join(" ")}
            >
              {/* Rank */}
              <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
                {ranked && index === 0 ? (
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-200 via-yellow-400 to-orange-400 text-lg text-white shadow-lg shadow-amber-200/30 dark:shadow-none">
                    ♛
                  </div>
                ) : ranked && index === 1 ? (
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-slate-200 to-slate-400 text-sm font-black text-white">
                    2
                  </div>
                ) : ranked && index === 2 ? (
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-200 to-orange-400 text-sm font-black text-white">
                    3
                  </div>
                ) : (
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-[11px] font-black text-zinc-400 dark:bg-white/[0.06] dark:text-zinc-500">
                    {ranked ? String(index + 1).padStart(2, "0") : "—"}
                  </span>
                )}
              </div>

              {/* Profile */}
              <Link
                href={`/post/${post.id}`}
                target="_blank"
                rel="noreferrer"
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-fuchsia-400 to-violet-500 text-[10px] font-black text-white ring-2 ring-white dark:ring-zinc-900">
                  {post.imageUrl ? (
                    <img
                      src={post.imageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    getInitials(post.handle)
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-extrabold tracking-tight text-zinc-800 dark:text-zinc-100">
                      @{post.handle}
                    </span>

                    {index === 0 && ranked && (
                      <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider text-amber-600 dark:bg-amber-400/10 dark:text-amber-400">
                        Top
                      </span>
                    )}
                  </div>

                  <span className="mt-0.5 block text-[10px] font-medium text-zinc-400">
                    {metric === "bid"
                      ? `${money.format(post.bid)} current bid`
                      : `${visits.toLocaleString()} profile ${
                          visits === 1 ? "visit" : "visits"
                        }`}
                  </span>
                </div>
              </Link>

              {/* Social profile link */}
              {post.socialUrl && (
                <a
                  href={post.socialUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => recordClick(post.id)}
                  aria-label={`Visit @${post.handle} social profile`}
                  className="flex shrink-0 items-center gap-1 rounded-lg px-1.5 py-1 text-[10px] font-bold text-zinc-400 transition hover:bg-fuchsia-100 hover:text-fuchsia-500 dark:hover:bg-fuchsia-500/10"
                >
                  <span>↗</span>
                  <span>{visits > 0 ? visits.toLocaleString() : ""}</span>
                </a>
              )}

              <SharePostButton
                postId={post.id}
                handle={post.handle}
                size="sm"
              />

              <Link
                href={`/post/${post.id}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`View post by ${post.handle}`}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-sm text-zinc-300 transition-all group-hover:translate-x-0.5 group-hover:bg-fuchsia-100 group-hover:text-fuchsia-500 dark:group-hover:bg-fuchsia-500/10"
              >
                →
              </Link>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function DiscoverySidebar() {
  const [data, setData] = useState<{
    todayRankings: DiscoveryPost[];
    topVisits: DiscoveryPost[];
    todayVisits: DiscoveryPost[];
  }>({
    todayRankings: [],
    topVisits: [],
    todayVisits: [],
  });

  const [activeTab, setActiveTab] =
    useState<LeaderboardTab>("today-bid");

  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);

    fetch("/api/posts/discover")
      .then(async (response) =>
        response.ok ? response.json() : null
      )
      .then((res) => {
        if (res) {
          setData({
            todayRankings: res.todayRankings ?? res.rankings ?? [],
            topVisits: res.topVisits ?? [],
            todayVisits: res.todayVisits ?? [],
          });
        }
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);

    window.addEventListener("posts:changed", load);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("posts:changed", load);
    };
  }, [load]);

  const displayedPosts =
    activeTab === "today-bid"
      ? data.todayRankings
      : activeTab === "all-visits"
      ? data.topVisits
      : data.todayVisits;

  const metricType = activeTab === "today-bid" ? "bid" : "visits";

  const activeTabData = tabs.find((tab) => tab.id === activeTab)!;

  return (
    <aside className="w-full">
      <section className="relative overflow-hidden rounded-[28px] border border-zinc-200/80 bg-white/80 p-5 shadow-[0_8px_40px_-20px_rgba(0,0,0,0.18)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-[#111113]/80">
        {/* Ambient decoration */}
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-fuchsia-400/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-40 w-40 rounded-full bg-violet-400/10 blur-3xl" />

        {/* Header */}
        <div className="relative flex items-start justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-gradient-to-br from-fuchsia-500 to-violet-500 text-[11px] text-white shadow-sm">
                ♛
              </span>

              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-fuchsia-500">
                Discover greatness
              </p>
            </div>

            <h3 className="text-xl font-black tracking-[-0.04em] text-zinc-900 dark:text-white">
              Leaderboard
            </h3>

            <p className="mt-1.5 max-w-[220px] text-[11px] leading-relaxed text-zinc-400">
              See who's turning heads across PhotoBid.
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-1.5 dark:border-emerald-500/10 dark:bg-emerald-500/[0.07]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
              Live
            </span>
          </div>
        </div>

        {/* Tab navigation */}
        <div className="relative mt-5 grid grid-cols-3 gap-1 rounded-2xl bg-zinc-100/80 p-1 dark:bg-white/[0.045]">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={[
                  "relative flex flex-col items-center gap-1 rounded-xl px-1 py-3 text-center transition-all duration-300",
                  isActive
                    ? "bg-white text-zinc-900 shadow-sm dark:bg-white/[0.12] dark:text-white"
                    : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200",
                ].join(" ")}
              >
                <span
                  className={[
                    "text-sm transition-transform",
                    isActive ? "scale-110 text-fuchsia-500" : "",
                  ].join(" ")}
                >
                  {tab.icon}
                </span>

                <span className="text-[9px] font-extrabold leading-tight">
                  {tab.label}
                </span>

                {isActive && (
                  <span className="absolute bottom-0.5 h-0.5 w-4 rounded-full bg-fuchsia-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Active tab description */}
        <div className="mt-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-extrabold text-zinc-800 dark:text-zinc-100">
              {activeTabData.description}
            </p>
            <p className="mt-1 text-[10px] text-zinc-400">
              Updated automatically
            </p>
          </div>

          <span className="rounded-full bg-fuchsia-50 px-2 py-1 text-[9px] font-bold text-fuchsia-500 dark:bg-fuchsia-500/10">
            TOP 10
          </span>
        </div>

        <div className="my-4 h-px bg-gradient-to-r from-transparent via-zinc-200 to-transparent dark:via-white/10" />

        {/* Content */}
        {loading ? (
          <div className="space-y-3 py-1">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="flex animate-pulse items-center gap-3 p-2"
              >
                <div className="h-9 w-9 rounded-xl bg-zinc-100 dark:bg-white/[0.06]" />
                <div className="h-9 w-9 rounded-full bg-zinc-100 dark:bg-white/[0.06]" />
                <div className="flex-1 space-y-2">
                  <div className="h-2.5 w-24 rounded-full bg-zinc-100 dark:bg-white/[0.06]" />
                  <div className="h-2 w-16 rounded-full bg-zinc-100 dark:bg-white/[0.06]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <PostList
            posts={displayedPosts}
            ranked
            metric={metricType}
          />
        )}

        {/* Footer */}
        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-white/[0.06]">
          <span className="text-[10px] text-zinc-400">
            Rankings refresh with new activity
          </span>

          <span className="text-sm text-fuchsia-400">✦</span>
        </div>
      </section>
    </aside>
  );
}