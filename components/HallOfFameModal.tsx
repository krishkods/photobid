"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import type {
  HallOfFameEntry,
  DayArchive,
} from "@/app/api/fomo/hall-of-fame/route";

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
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"pending" | "archives">(
    "pending"
  );

  const [data, setData] = useState<{
    liveCandidates: HallOfFameEntry[];
    archives: DayArchive[];
  } | null>(null);

  const [loading, setLoading] = useState(true);

  // Ensure document.body is available before creating the portal
  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent the background page from scrolling while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [isOpen]);

  // Close modal with Escape key
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  // Load Hall of Fame data
  useEffect(() => {
    if (!isOpen) return;

    let active = true;

    async function loadData() {
      try {
        setLoading(true);

        const res = await fetch("/api/fomo/hall-of-fame", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to load Hall of Fame data");
        }

        const json = await res.json();

        if (active) {
          setData(json);
        }
      } catch {
        if (active) {
          setData(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen || !mounted) {
    return null;
  }

  const hours = Math.floor(secondsRemaining / 3600);
  const minutes = Math.floor((secondsRemaining % 3600) / 60);
  const seconds = secondsRemaining % 60;

  return createPortal(
    <div
      className="
        fixed inset-0 z-[999999]
        isolate flex items-center justify-center
        bg-black/70 p-4
        backdrop-blur-sm
        animate-in fade-in duration-200
      "
      role="dialog"
      aria-modal="true"
      aria-label="PhotoBid Hall of Fame"
      onClick={onClose}
    >
      {/* Modal container */}
      <div
        className="
          relative z-10 isolate
          flex min-h-0 max-h-[90dvh]
          w-full max-w-2xl
          flex-col overflow-hidden
          rounded-3xl
          border border-zinc-200/80
          bg-white
          shadow-2xl
          dark:border-white/10
          dark:bg-zinc-900
        "
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header - never scrolls */}
        <header
          className="
            relative z-20 shrink-0
            overflow-hidden
            border-b border-zinc-200/80
            bg-white
            dark:border-white/10
            dark:bg-zinc-900
          "
        >
          <div className="relative bg-gradient-to-r from-amber-500/10 via-fuchsia-500/10 to-violet-500/10 p-6">
            <button
              type="button"
              onClick={onClose}
              className="
                absolute right-4 top-4
                z-30
                flex h-8 w-8
                items-center justify-center
                rounded-full
                bg-zinc-100
                text-zinc-500
                transition
                hover:bg-zinc-200
                dark:bg-white/10
                dark:text-zinc-400
                dark:hover:bg-white/20
              "
              aria-label="Close modal"
            >
              ✕
            </button>

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
              <span>🏆</span>
              <span>Permanent Digital Archive</span>
            </div>

            <h2 className="mt-1 pr-8 text-2xl font-black tracking-tight text-zinc-950 dark:text-white sm:text-3xl">
              PhotoBid Hall of Fame
            </h2>

            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
              At midnight UTC every day, the top 3 spots are sealed forever
              into web history.
            </p>

            {/* Countdown */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-amber-50/80 px-3.5 py-1.5 text-xs font-black text-amber-900 shadow-sm dark:border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
              </span>

              <span>
                Today&apos;s Seal: {String(hours).padStart(2, "0")}h{" "}
                {String(minutes).padStart(2, "0")}m{" "}
                {String(seconds).padStart(2, "0")}s left
              </span>
            </div>

            {/* Tabs */}
            <div className="-mb-6 mt-5 flex gap-2 overflow-x-auto border-b border-zinc-200 pb-2 dark:border-white/10">
              <button
                type="button"
                onClick={() => setActiveTab("pending")}
                className={`shrink-0 border-b-2 px-3 pb-2 text-xs font-black uppercase tracking-wide transition ${
                  activeTab === "pending"
                    ? "border-amber-500 text-amber-600 dark:text-amber-400"
                    : "border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                }`}
              >
                Today&apos;s Pending Champions
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("archives")}
                className={`shrink-0 border-b-2 px-3 pb-2 text-xs font-black uppercase tracking-wide transition ${
                  activeTab === "archives"
                    ? "border-amber-500 text-amber-600 dark:text-amber-400"
                    : "border-transparent text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"
                }`}
              >
                Past Daily Archives
              </button>
            </div>
          </div>
        </header>

        {/* Only this section scrolls */}
        <main
          className="
            relative z-0
            min-h-0 flex-1
            overflow-y-auto
            overscroll-contain
            bg-white
            p-6
            dark:bg-zinc-900
          "
        >
          {loading ? (
            <div className="py-12 text-center text-sm font-semibold text-zinc-400">
              Loading Hall of Fame records...
            </div>
          ) : activeTab === "pending" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-3.5 text-xs text-amber-900 dark:text-amber-300">
                <span className="font-bold">⚠️ High Stakes:</span>{" "}
                The creators currently in these 3 spots will receive the
                permanent Gold, Silver, and Bronze Digital Trophies when the
                clock strikes 00:00:00 UTC.
              </div>

              {data?.liveCandidates &&
              data.liveCandidates.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-3">
                  {data.liveCandidates.map((candidate) => {
                    const medal =
                      candidate.rank === 1
                        ? {
                            emoji: "🥇",
                            label: "Gold Billboard",
                            bg: "bg-amber-100 dark:bg-amber-950/30 border-amber-300",
                          }
                        : candidate.rank === 2
                          ? {
                              emoji: "🥈",
                              label: "Silver Spotlight",
                              bg: "bg-slate-100 dark:bg-slate-800/40 border-slate-300",
                            }
                          : {
                              emoji: "🥉",
                              label: "Bronze Legend",
                              bg: "bg-orange-100 dark:bg-orange-950/30 border-orange-300",
                            };

                    return (
                      <div
                        key={candidate.rank}
                        className={`flex flex-col justify-between rounded-2xl border p-4 text-center ${medal.bg}`}
                      >
                        <div>
                          <div className="mb-1 text-3xl">
                            {medal.emoji}
                          </div>

                          <span className="rounded-full bg-white/80 px-2 py-0.5 text-[9px] font-black uppercase text-zinc-800 dark:bg-black/40 dark:text-zinc-200">
                            {medal.label}
                          </span>

                          <div className="mt-3 truncate text-sm font-bold text-zinc-950 dark:text-white">
                            {candidate.handle}
                          </div>

                          <div className="mt-1 text-xs font-black text-amber-600 dark:text-amber-400">
                            ${candidate.bid.toFixed(2)} Winning Bid
                          </div>
                        </div>

                        {candidate.postId && (
                          <div className="mt-4">
                            <Link
                              href={`/post/${candidate.postId}`}
                              onClick={onClose}
                              className="
                                block w-full rounded-xl
                                bg-zinc-950 py-1.5
                                text-xs font-bold text-white
                                hover:bg-zinc-800
                                dark:bg-white dark:text-zinc-950
                              "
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
                  No posts yet today. Be the first to place a bid and secure
                  #1 Gold!
                </div>
              )}

              <div className="rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 text-center dark:border-white/10 dark:bg-zinc-800/40">
                <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  Want today&apos;s Gold Billboard trophy on your profile?
                </p>

                <Link
                  href="#create"
                  onClick={onClose}
                  className="
                    mt-2 inline-block rounded-full
                    bg-fuchsia-600 px-5 py-2
                    text-xs font-black text-white
                    shadow-lg shadow-fuchsia-500/20
                    transition hover:bg-fuchsia-500
                  "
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
                    className="
                      rounded-2xl
                      border border-zinc-200
                      bg-zinc-50/50 p-4
                      dark:border-white/10
                      dark:bg-zinc-800/30
                    "
                  >
                    <div className="flex items-center justify-between border-b border-zinc-200/60 pb-2 dark:border-white/10">
                      <div>
                        <span className="text-xs font-black text-zinc-950 dark:text-white">
                          📅 {archive.formattedDate}
                        </span>

                        <span className="ml-2 text-[10px] text-zinc-400">
                          SEALED BILLBOARD #
                          {archive.date.replace(/-/g, "")}
                        </span>
                      </div>

                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        ${archive.totalPool.toFixed(2)} Pool
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                      {archive.podium.map((podium) => (
                        <div
                          key={podium.rank}
                          className="
                            rounded-xl border border-zinc-100
                            bg-white p-2.5 shadow-sm
                            dark:border-white/5
                            dark:bg-zinc-900
                          "
                        >
                          <div className="text-lg">
                            {podium.rank === 1
                              ? "🥇"
                              : podium.rank === 2
                                ? "🥈"
                                : "🥉"}
                          </div>

                          <div className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100">
                            {podium.handle}
                          </div>

                          <div className="text-[11px] font-black text-amber-600 dark:text-amber-400">
                            ${podium.bid}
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
        </main>
      </div>
    </div>,
    document.body
  );
}