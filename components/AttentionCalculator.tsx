"use client";

import { useState } from "react";
import Link from "next/link";

type SpotTier = {
  rank: number;
  label: string;
  badge: string;
  suggestedBid: number;
  monthlyVisits: number;
  cpcValue: number; // equivalent CPC value
  inquiries: number;
};

const TIERS: SpotTier[] = [
  {
    rank: 1,
    label: "#1 Billboard Champion",
    badge: "👑 The Crown",
    suggestedBid: 120,
    monthlyVisits: 2850,
    cpcValue: 7125, // $2.50 CPC equivalent
    inquiries: 340,
  },
  {
    rank: 2,
    label: "#2 Spotlight",
    badge: "🥈 Silver Wing",
    suggestedBid: 75,
    monthlyVisits: 1650,
    cpcValue: 4125,
    inquiries: 195,
  },
  {
    rank: 3,
    label: "#3 Podium Finish",
    badge: "🥉 Bronze Spotlight",
    suggestedBid: 45,
    monthlyVisits: 1100,
    cpcValue: 2750,
    inquiries: 130,
  },
  {
    rank: 5,
    label: "Top 10 Spotlight",
    badge: "⭐ Front Row",
    suggestedBid: 25,
    monthlyVisits: 620,
    cpcValue: 1550,
    inquiries: 75,
  },
];

export default function AttentionCalculator() {
  const [selectedRank, setSelectedRank] = useState<number>(1);
  const [customBid, setCustomBid] = useState<number>(120);

  const activeTier = TIERS.find((t) => t.rank === selectedRank) || TIERS[0];

  // Dynamically calculate based on custom bid
  const multiplier = customBid / activeTier.suggestedBid;
  const estimatedVisits = Math.round(activeTier.monthlyVisits * Math.sqrt(multiplier));
  const equivalentAdSpend = Math.round(estimatedVisits * 2.5);
  const roiFactor = ((equivalentAdSpend / Math.max(1, customBid))).toFixed(1);

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-10">
      <div className="overflow-hidden rounded-[2.5rem] border border-fuchsia-500/20 bg-gradient-to-b from-white/95 via-fuchsia-50/30 to-violet-50/20 p-6 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:from-zinc-900/90 dark:via-zinc-900/50 dark:to-zinc-950/80 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          {/* Left Column: Heading and Inputs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-200 bg-fuchsia-500/10 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-fuchsia-600 dark:border-fuchsia-500/30 dark:text-fuchsia-400">
              <span>📊</span> Missed Traffic & Attention Calculator
            </div>

            <h2 className="text-3xl font-black tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
              How much attention are you{" "}
              <span className="bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
                leaving on the table?
              </span>
            </h2>

            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              When someone else holds the #1 Billboard, every single visitor to photobid.space sees their handle, their artwork, and visits their profile. Here is what that attention is worth compared to traditional social media ads:
            </p>

            {/* Target Tier Selection */}
            <div>
              <label className="block text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300 mb-2.5">
                Choose Target Ranking Position
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {TIERS.map((tier) => (
                  <button
                    key={tier.rank}
                    type="button"
                    onClick={() => {
                      setSelectedRank(tier.rank);
                      setCustomBid(tier.suggestedBid);
                    }}
                    className={`rounded-2xl p-3 text-left transition-all border ${
                      selectedRank === tier.rank
                        ? "border-fuchsia-500 bg-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/25 scale-[1.02]"
                        : "border-zinc-200 bg-white/80 text-zinc-800 hover:border-zinc-300 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200"
                    }`}
                  >
                    <div className="text-[10px] font-black uppercase opacity-90">
                      {tier.badge}
                    </div>
                    <div className="text-xs font-bold mt-1 truncate">
                      {tier.label.split(" ")[0]} {tier.label.split(" ")[1]}
                    </div>
                    <div className="text-xs font-black mt-1">
                      ${tier.suggestedBid}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Bid Slider */}
            <div className="rounded-2xl border border-zinc-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">
                <span>Proposed Bid Amount:</span>
                <span className="font-mono text-base font-black text-fuchsia-600 dark:text-fuchsia-400">
                  ${customBid}
                </span>
              </div>
              <input
                type="range"
                min="10"
                max="500"
                step="5"
                value={customBid}
                onChange={(e) => setCustomBid(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-zinc-200 accent-fuchsia-500 dark:bg-zinc-700"
              />
              <div className="mt-1 flex justify-between text-[10px] text-zinc-400">
                <span>$10 min</span>
                <span>$250</span>
                <span>$500 max</span>
              </div>
            </div>
          </div>

          {/* Right Column: Attention Metrics Cards */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid gap-3.5 sm:grid-cols-2">
              {/* Metric 1: Monthly Visits */}
              <div className="rounded-3xl border border-zinc-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-zinc-800/60">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-zinc-400">
                    Est. Profile Clicks
                  </span>
                  <span className="text-lg">👀</span>
                </div>
                <div className="mt-2 text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
                  {estimatedVisits.toLocaleString()}
                </div>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Direct visits routed to your social profile
                </p>
              </div>

              {/* Metric 2: Ad Spend Equivalent */}
              <div className="rounded-3xl border border-emerald-300/60 bg-emerald-50/50 p-5 shadow-sm backdrop-blur-md dark:border-emerald-500/20 dark:bg-emerald-950/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Meta / Google Ad Value
                  </span>
                  <span className="text-lg">💰</span>
                </div>
                <div className="mt-2 text-3xl font-black tracking-tight text-emerald-700 dark:text-emerald-300">
                  ${equivalentAdSpend.toLocaleString()}
                </div>
                <p className="mt-1 text-xs text-emerald-600/80 dark:text-emerald-400/80">
                  What you&apos;d pay Instagram ads for this traffic
                </p>
              </div>

              {/* Metric 3: Attention Multiplier */}
              <div className="rounded-3xl border border-fuchsia-200/80 bg-fuchsia-50/50 p-5 shadow-sm backdrop-blur-md dark:border-fuchsia-500/20 dark:bg-fuchsia-950/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-fuchsia-700 dark:text-fuchsia-400">
                    Attention ROI
                  </span>
                  <span className="text-lg">⚡</span>
                </div>
                <div className="mt-2 text-3xl font-black tracking-tight text-fuchsia-600 dark:text-fuchsia-300">
                  {roiFactor}x
                </div>
                <p className="mt-1 text-xs text-fuchsia-600/80 dark:text-fuchsia-400/80">
                  Return on attention vs traditional PPC campaigns
                </p>
              </div>

              {/* Metric 4: Est. New Connections */}
              <div className="rounded-3xl border border-cyan-200/80 bg-cyan-50/50 p-5 shadow-sm backdrop-blur-md dark:border-cyan-500/20 dark:bg-cyan-950/20">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-cyan-700 dark:text-cyan-400">
                    New Clients / Fans
                  </span>
                  <span className="text-lg">🚀</span>
                </div>
                <div className="mt-2 text-3xl font-black tracking-tight text-cyan-700 dark:text-cyan-300">
                  ~{Math.round(activeTier.inquiries * multiplier)}
                </div>
                <p className="mt-1 text-xs text-cyan-600/80 dark:text-cyan-400/80">
                  High-intent fans discovering your brand
                </p>
              </div>
            </div>

            {/* Call to Action Bar */}
            <div className="rounded-3xl bg-zinc-950 p-5 text-white shadow-xl dark:bg-white dark:text-zinc-950">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-zinc-400 dark:text-zinc-500">
                    Ready to capture this spotlight?
                  </div>
                  <div className="text-sm font-black text-white dark:text-zinc-900">
                    Claim {activeTier.label} for ${customBid}
                  </div>
                </div>

                <Link
                  href="#create"
                  className="rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-500 px-6 py-2.5 text-xs font-black text-white shadow-lg transition hover:scale-105 hover:opacity-95"
                >
                  Publish & Outbid Now ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
