"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HallOfFameEntry, DayArchive } from "@/app/api/fomo/hall-of-fame/route";

interface HallOfFameModalProps {
  isOpen: boolean;
  onClose: () => void;
  secondsRemaining: number;
}

export default function HallOfFameModal({
  isOpen,
  onClose,
  secondsRemaining,
}: HallOfFameModalProps) {
  const [activeTab, setActiveTab] = useState<"pending" | "archives">("pending");
  const [data, setData] = useState<{
    liveCandidates: HallOfFameEntry[];
    archives: DayArchive[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    async function loadData() {
      try {
        setLoading(true);
        const res = await fetch("/api/fomo/hall-of-fame", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (active) {
          setData(json);
        }
      } catch {
        // fallback
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const hours = Math.floor(secondsRemaining / 3600);
  const minutes = Math.floor((secondsRemaining % 3600) / 60);
  const seconds = secondsRemaining % 60;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-2xl dark:border-white/10 dark:bg-zinc-900 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-amber-500/10 via-fuchsia-500/10 to-violet-500/10 p-6 border-b border-zinc-200/80 dark:border-white/10 shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 hover:bg-zinc-200 dark:bg-white/10 dark:text-zinc-400 dark:hover:bg-white/20 transition"
            aria-label="Close modal"
          >
            ✕
          </button>

          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
            <span>🏆</span> Permanent Digital Archive
          </div>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
            PhotoBid Hall of Fame
          </h2>
          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
            At midnight UTC every day, the top 3 spots are sealed forever into web history.
          </p>

          {/* Countdown Pill */}
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-amber-50/80 px-3.5 py-1.5 text-xs font-black text-amber-900 shadow-sm dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500"></span>
            </span>
            <span>
              Today&apos;s Seal: {String(hours).padStart(2, "0")}h {String(minutes).padStart(2, "0")}m {String(seconds).padStart(2, "0")}s left
            </span>
          </div>

          {/* Tabs */}
          <div className="mt-5 flex gap-2 border-b border-zinc-200 dark:border-white/10 -mb-6 pb-2">
            <button
              onClick={() => setActiveTab("pending")}
              className={`pb-2 px-3 text-xs font-black tracking-wide uppercase transition border-b-2 ${
                activeTab === "pending"
                  ? "border-amber-500 text-amber-600 dark:text-amber-400"
                  : "border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              }`}
            >
              Today&apos;s Pending Champions
            </button>
            <button
              onClick={() => setActiveTab("archives")}
              className={`pb-2 px-3 text-xs font-black tracking-wide uppercase transition border-b-2 ${
                activeTab === "archives"
                  ? "border-amber-500 text-amber-600 dark:text-amber-400"
                  : "border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
              }`}
            >
              Past Daily Archives
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="py-12 text-center text-sm font-semibold text-zinc-400">
              Loading Hall of Fame records...
            </div>
          ) : activeTab === "pending" ? (
            <div className="space-y-3">
              <div className="rounded-2xl bg-amber-500/10 p-3.5 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-300">
                <span className="font-bold">⚠️ High Stakes:</span> The creators currently in these 3 spots will receive the permanent Gold, Silver, and Bronze Digital Trophies when the clock strikes 00:00:00 UTC.
              </div>

              {data?.liveCandidates && data.liveCandidates.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {data.liveCandidates.map((c) => {
                    const medal =
                      c.rank === 1
                        ? { emoji: "🥇", label: "Gold Billboard", bg: "bg-amber-100 dark:bg-amber-950/30 border-amber-300" }
                        : c.rank === 2
                        ? { emoji: "🥈", label: "Silver Spotlight", bg: "bg-slate-100 dark:bg-slate-800/40 border-slate-300" }
                        : { emoji: "🥉", label: "Bronze Legend", bg: "bg-orange-100 dark:bg-orange-950/30 border-orange-300" };

                    return (
                      <div
                        key={c.rank}
                        className={`rounded-2xl border p-4 text-center flex flex-col justify-between ${medal.bg}`}
                      >
                        <div>
                          <div className="text-3xl mb-1">{medal.emoji}</div>
                          <span className="rounded-full bg-white/80 dark:bg-black/40 px-2 py-0.5 text-[9px] font-black uppercase text-zinc-800 dark:text-zinc-200">
                            {medal.label}
                          </span>
                          <div className="mt-3 font-bold text-sm text-zinc-950 dark:text-white truncate">
                            {c.handle}
                          </div>
                          <div className="text-xs font-black text-amber-600 dark:text-amber-400 mt-1">
                            ${c.bid.toFixed(2)} Winning Bid
                          </div>
                        </div>

                        {c.postId && (
                          <div className="mt-4">
                            <Link
                              href={`/post/${c.postId}`}
                              onClick={onClose}
                              className="block w-full rounded-xl bg-zinc-950 py-1.5 text-xs font-bold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
                            >
                              View / Outbid ↗
                            </Link>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-zinc-400">
                  No posts yet today. Be the first to place a bid and secure #1 Gold!
                </div>
              )}

              <div className="mt-4 rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 text-center dark:border-white/10 dark:bg-zinc-800/40">
                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  Want today&apos;s Gold Billboard trophy on your profile?
                </p>
                <Link
                  href="#create"
                  onClick={onClose}
                  className="mt-2 inline-block rounded-full bg-fuchsia-600 px-5 py-2 text-xs font-black text-white shadow-lg shadow-fuchsia-500/20 hover:bg-fuchsia-500 transition"
                >
                  Place Bid to Take #1 Before Midnight ↗
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {data?.archives && data.archives.length > 0 ? (
                data.archives.map((archive) => (
                  <div
                    key={archive.date}
                    className="rounded-2xl border border-zinc-200 bg-zinc-50/50 p-4 dark:border-white/10 dark:bg-zinc-800/30"
                  >
                    <div className="flex items-center justify-between border-b border-zinc-200/60 pb-2 dark:border-white/10">
                      <div>
                        <span className="text-xs font-black text-zinc-950 dark:text-white">
                          📅 {archive.formattedDate}
                        </span>
                        <span className="ml-2 text-[10px] text-zinc-400">
                          SEALED BILBOARD #{archive.date.replace(/-/g, "")}
                        </span>
                      </div>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        ${archive.totalPool.toFixed(2)} Pool
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      {archive.podium.map((p) => (
                        <div
                          key={p.rank}
                          className="rounded-xl bg-white p-2.5 shadow-sm border border-zinc-100 dark:border-white/5 dark:bg-zinc-900"
                        >
                          <div className="text-lg">
                            {p.rank === 1 ? "🥇" : p.rank === 2 ? "🥈" : "🥉"}
                          </div>
                          <div className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            {p.handle}
                          </div>
                          <div className="text-[11px] font-black text-amber-600 dark:text-amber-400">
                            ${p.bid}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-sm text-zinc-400">
                  Historical archives are compiling.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
