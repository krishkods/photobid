"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type TickerEvent = {
  id: string;
  type: "dethrone" | "boost" | "podium" | "monopoly" | "war";
  headline: string;
  subtext: string;
  handle: string;
  rivalHandle?: string;
  bid: number;
  postId?: string;
  timestamp: string;
};

export default function DethroneTicker() {
  const [events, setEvents] = useState<TickerEvent[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchTicker() {
      try {
        const res = await fetch("/api/fomo/ticker", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && data.events && data.events.length > 0) {
          setEvents(data.events);
        }
      } catch {
        // Silent catch
      }
    }

    fetchTicker();
    const interval = setInterval(fetchTicker, 20000); // Poll every 20s for live rivalry updates

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Cycle through events every 4 seconds unless paused
  useEffect(() => {
    if (events.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % events.length);
    }, 4500);

    return () => clearInterval(timer);
  }, [events.length, isPaused]);

  if (!events.length) {
    return null;
  }

  const current = events[currentIndex];

  const badgeColor =
    current.type === "dethrone"
      ? "bg-rose-500 text-white shadow-rose-500/30"
      : current.type === "boost"
      ? "bg-amber-500 text-white shadow-amber-500/30"
      : current.type === "war"
      ? "bg-orange-600 text-white shadow-orange-600/30"
      : "bg-fuchsia-600 text-white shadow-fuchsia-600/30";

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative z-30 w-full border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/80"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
        {/* Left: Live Ticker Indicator */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500"></span>
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-wider shadow-sm sm:text-[10px] ${badgeColor}`}
          >
            {current.type === "dethrone"
              ? "🚨 DETHRONED"
              : current.type === "boost"
              ? "⚡ BOOST"
              : current.type === "war"
              ? "🔥 WAR"
              : "👑 MONOPOLY"}
          </span>
        </div>

        {/* Center: Message & Subtext */}
        <div className="min-w-0 flex-1 overflow-hidden text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 sm:justify-start">
            <span className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100 sm:text-sm">
              {current.headline}
            </span>
            <span className="hidden text-xs text-zinc-500 dark:text-zinc-400 md:inline">
              — {current.subtext}
            </span>
          </div>
        </div>

        {/* Right: Actions & Social Bot Tag */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden items-center gap-1 rounded-full border border-zinc-200/60 bg-zinc-100/70 px-2 py-0.5 text-[10px] font-semibold text-zinc-500 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 lg:flex">
            <svg
              className="h-3 w-3 fill-current text-sky-500"
              viewBox="0 0 24 24"
            >
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
            Auto-tweeted
          </span>

          {current.postId ? (
            <Link
              href={`/post/${current.postId}`}
              className="rounded-full bg-zinc-900 px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-fuchsia-600 dark:bg-white dark:text-zinc-900 dark:hover:bg-fuchsia-400"
            >
              View ↗
            </Link>
          ) : (
            <Link
              href="#create"
              className="rounded-full bg-zinc-900 px-2.5 py-1 text-[10px] font-bold text-white transition hover:bg-fuchsia-600 dark:bg-white dark:text-zinc-900 dark:hover:bg-fuchsia-400"
            >
              Outbid ↗
            </Link>
          )}

          {/* Nav arrows if multiple events */}
          {events.length > 1 && (
            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex(
                    (prev) => (prev - 1 + events.length) % events.length
                  )
                }
                className="flex h-5 w-5 items-center justify-center rounded-full text-xs text-zinc-400 hover:bg-zinc-200 dark:hover:bg-white/10"
                aria-label="Previous event"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() =>
                  setCurrentIndex((prev) => (prev + 1) % events.length)
                }
                className="flex h-5 w-5 items-center justify-center rounded-full text-xs text-zinc-400 hover:bg-zinc-200 dark:hover:bg-white/10"
                aria-label="Next event"
              >
                ›
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
