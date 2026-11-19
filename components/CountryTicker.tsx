"use client";

import { useEffect, useState } from "react";

type CountryTickerProps = {
  onOpenVoteModal: () => void;
};

export default function CountryTicker({ onOpenVoteModal }: CountryTickerProps) {
  const [messages, setMessages] = useState<string[]>([
    "🏆 Global Country Rankings are live — Vote for your country!",
    "⚡ Fixed bid of $1.00 per vote — boost your country to #1",
    "🌍 240+ countries competing for the #1 world position",
    "🚀 Every vote immediately boosts your country on the leaderboard",
  ]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    async function loadLeader() {
      try {
        const res = await fetch("/api/countries", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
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
    void loadLeader();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % messages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <div className="relative z-30 w-full border-b border-zinc-200/80 bg-white/90 backdrop-blur-md dark:border-white/10 dark:bg-zinc-950/80">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex items-center gap-2 shrink-0">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
          </span>
          <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 sm:text-[10px]">
            LIVE RANKINGS
          </span>
        </div>

        <div className="min-w-0 flex-1 overflow-hidden text-center sm:text-left">
          <p className="truncate text-xs font-bold text-zinc-900 dark:text-zinc-100 sm:text-sm">
            {messages[index]}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenVoteModal}
            className="rounded-full bg-zinc-950 px-3 py-1 text-[11px] font-bold text-white transition hover:bg-fuchsia-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Vote $1 ↗
          </button>
        </div>
      </div>
    </div>
  );
}
