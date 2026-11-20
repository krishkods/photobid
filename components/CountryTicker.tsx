"use client";

import { useEffect, useState } from "react";

type CountryTickerProps = {
  onOpenVoteModal: () => void;
};

export default function CountryTicker({ onOpenVoteModal }: CountryTickerProps) {
  const [totalVotes, setTotalVotes] = useState<number | null>(null);
  const [messages, setMessages] = useState<string[]>([
    "🏆 Global Country Rankings are live — Vote for your country!",
    "Fixed bid of $1.00 per vote — boost your country to #1",
    "🌍 240+ countries competing for the #1 world position",
    "Every vote immediately boosts your country on the leaderboard",
  ]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch("/api/countries", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.totalVotes === "number") {
            setTotalVotes(data.totalVotes);
          }
          if (data.leader && data.leader.votes > 0) {
            setMessages((prev) => [
              `👑 Current Leader: ${data.leader.name} ${data.leader.flagEmoji} with ${data.leader.votes} vote${data.leader.votes > 1 ? "s" : ""}!`,
              ...prev,
            ]);
          }
        }
      } catch {
        // Ignore
      }
    }
    void loadStats();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <div className="relative z-30 w-full border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-6">
        {/* LIVE badge — hidden on smallest screens to save space */}
        <div className="hidden items-center gap-2 shrink-0 xs:flex sm:flex">
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 sm:px-2.5 sm:text-[10px]">
            LIVE
          </span>
        </div>

        {/* Scrolling message */}
        <div className="min-w-0 flex-1 overflow-hidden text-left">
          <p className="truncate text-[11px] font-bold text-zinc-900 dark:text-zinc-100 sm:text-sm">
            {messages[index]}
          </p>
        </div>

        {/* Total votes pill — always visible, compact on mobile */}
        {totalVotes !== null && (
          <div className="flex items-center gap-1 shrink-0 rounded-full border border-zinc-200/80 bg-zinc-50 px-2 py-0.5 sm:gap-1.5 sm:px-3 sm:py-1 dark:border-white/10 dark:bg-zinc-900">
            <span className="hidden text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 sm:inline">Total votes:</span>
            <span className="text-[10px] font-semibold text-zinc-500 dark:text-zinc-400 sm:hidden">🗳️</span>
            <span className="font-black text-zinc-950 dark:text-white text-[11px] sm:text-sm tracking-tight">
              {totalVotes.toLocaleString()}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
