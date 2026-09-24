"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { CategoryLeader } from "@/app/api/fomo/categories/route";

const CATEGORY_ICONS: Record<string, string> = {
  Creators: "🎨",
  Aesthetics: "✨",
  Entertainment: "🍿",
  Sports: "⚡",
  Gaming: "🎮",
  Lifestyle: "☕",
  Trends: "🔥",
  Brands: "💼",
};

export default function CategoryMonopolyShowcase() {
  const [categories, setCategories] = useState<CategoryLeader[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/fomo/categories", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active && data.categories) {
          setCategories(data.categories);
        }
      } catch {
        // fallback
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-black uppercase tracking-wider text-violet-700 dark:border-violet-500/30 dark:bg-violet-950/30 dark:text-violet-300">
            <span>👑</span> Category Monopolies
          </div>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
            Own your niche.{" "}
            <span className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">
              Rule the category.
            </span>
          </h2>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 max-w-xl">
            Why fight the entire billboard when you can own 100% of your niche? Become the undisputed monarch of your category.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 dark:text-zinc-400">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          Live Monopoly Tracking
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-3xl border border-zinc-200 bg-zinc-100/50 animate-pulse dark:border-white/5 dark:bg-zinc-800/40"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => {
            const icon = CATEGORY_ICONS[cat.category] || "🌟";
            const isUnclaimed = !cat.hasLeader;

            return (
              <div
                key={cat.category}
                className={`group relative overflow-hidden rounded-3xl border p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  isUnclaimed
                    ? "border-dashed border-amber-400/80 bg-gradient-to-b from-amber-50/40 to-white dark:border-amber-500/30 dark:from-amber-950/10 dark:to-zinc-900"
                    : "border-zinc-200/80 bg-white/90 shadow-sm dark:border-white/10 dark:bg-zinc-900/80"
                }`}
              >
                {/* Header Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-zinc-100 text-lg dark:bg-white/10 shadow-sm">
                      {icon}
                    </span>
                    <span className="font-black text-sm text-zinc-950 dark:text-white">
                      {cat.category}
                    </span>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                      isUnclaimed
                        ? "bg-amber-400 text-amber-950 animate-pulse shadow-sm"
                        : "bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-300"
                    }`}
                  >
                    {isUnclaimed ? "🔥 UNCLAIMED" : "👑 MONOPOLY"}
                  </span>
                </div>

                {/* Leader Info or Open Alert */}
                <div className="mt-4 min-h-[52px]">
                  {isUnclaimed ? (
                    <div>
                      <p className="text-xs font-bold text-amber-900 dark:text-amber-300">
                        Zero competitors right now!
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Place a $2 bid to seize 100% monopoly over {cat.category}.
                      </p>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                          Reigning Monarch:
                        </span>
                        <span className="font-mono text-xs font-black text-emerald-600 dark:text-emerald-400">
                          ${cat.bid.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-sm font-black text-zinc-950 dark:text-white truncate mt-0.5">
                        {cat.handle}
                      </p>
                      <p className="text-[10px] text-zinc-400">
                        Controls {cat.monopolyShare}% category attention
                      </p>
                    </div>
                  )}
                </div>

                {/* Takeover CTA */}
                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-white/5">
                  <Link
                    href={`#create`}
                    className={`flex w-full items-center justify-center gap-1 rounded-2xl py-2 text-xs font-black transition ${
                      isUnclaimed
                        ? "bg-amber-500 text-white shadow-md shadow-amber-500/25 hover:bg-amber-400"
                        : "bg-zinc-950 text-white hover:bg-fuchsia-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-fuchsia-400"
                    }`}
                  >
                    {isUnclaimed
                      ? `Claim for $${cat.takeoverBid.toFixed(2)} ↗`
                      : `Dethrone with $${cat.takeoverBid.toFixed(2)} ↗`}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
