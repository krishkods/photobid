"use client";

import { useState } from "react";
import Link from "next/link";

type SpotTier = {
  rank: number;
  label: string;
  badge: string;
  suggestedBid: number;
  monthlyVisits: number;
  cpcValue: number;
  inquiries: number;
};

const TIERS: SpotTier[] = [
  {
    rank: 1,
    label: "#1 Billboard Champion",
    badge: "Crown Position",
    suggestedBid: 120,
    monthlyVisits: 2850,
    cpcValue: 7125,
    inquiries: 340,
  },
  {
    rank: 2,
    label: "#2 Spotlight",
    badge: "Silver Position",
    suggestedBid: 75,
    monthlyVisits: 1650,
    cpcValue: 4125,
    inquiries: 195,
  },
  {
    rank: 3,
    label: "#3 Podium Finish",
    badge: "Bronze Position",
    suggestedBid: 45,
    monthlyVisits: 1100,
    cpcValue: 2750,
    inquiries: 130,
  },
  {
    rank: 5,
    label: "Top 10 Spotlight",
    badge: "Front Row",
    suggestedBid: 25,
    monthlyVisits: 620,
    cpcValue: 1550,
    inquiries: 75,
  },
];

function formatNumber(value: number) {
  return value.toLocaleString("en-US");
}

export default function AttentionCalculator() {
  const [selectedRank, setSelectedRank] = useState<number>(1);
  const [customBid, setCustomBid] = useState<number>(120);

  const activeTier =
    TIERS.find((tier) => tier.rank === selectedRank) ?? TIERS[0];

  const multiplier = Math.max(
    0.1,
    customBid / activeTier.suggestedBid
  );

  const estimatedVisits = Math.round(
    activeTier.monthlyVisits * Math.sqrt(multiplier)
  );

  const equivalentAdSpend = Math.round(estimatedVisits * 2.5);

  const roiFactor = (
    equivalentAdSpend / Math.max(1, customBid)
  ).toFixed(1);

  const estimatedConnections = Math.round(
    activeTier.inquiries * multiplier
  );

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-[0_24px_80px_rgba(0,0,0,0.08)] dark:border-white/10 dark:bg-zinc-950">
        {/* Decorative background */}
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#fdbe00]/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-amber-500/5 blur-3xl" />

        <div className="relative grid gap-10 p-5 sm:p-8 lg:grid-cols-12 lg:gap-12 lg:p-12">
          {/* LEFT SIDE */}
          <div className="lg:col-span-5">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#fdbe00]/40 bg-[#fdbe00]/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-zinc-800 dark:text-[#fdbe00]">
              <span className="h-2 w-2 rounded-full bg-[#fdbe00]" />
              Attention Calculator
            </div>

            <h2 className="max-w-xl text-3xl font-black leading-[1.05] tracking-tight text-zinc-950 dark:text-white sm:text-4xl lg:text-[2.8rem]">
              Your photo deserves{" "}
              <span className="relative inline-block">
                the spotlight.
                <span className="absolute -bottom-1 left-0 h-1 w-full rounded-full bg-[#fdbe00]" />
              </span>
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-zinc-600 dark:text-zinc-400">
              Explore how your bid could position your photo across
              PhotoBid’s rankings and estimate the attention your profile
              might receive.
            </p>

            {/* RANK SELECTION */}
            <div className="mt-8">
              <div className="mb-3 flex items-center justify-between">
                <label className="text-xs font-black uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
                  Choose your position
                </label>

                <span className="text-[10px] font-bold text-zinc-400">
                  4 available tiers
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {TIERS.map((tier) => {
                  const isSelected = selectedRank === tier.rank;

                  return (
                    <button
                      key={tier.rank}
                      type="button"
                      onClick={() => {
                        setSelectedRank(tier.rank);
                        setCustomBid(tier.suggestedBid);
                      }}
                      className={`group relative overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 ${
                        isSelected
                          ? "border-[#fdbe00] bg-[#fdbe00] text-zinc-950 shadow-lg shadow-[#fdbe00]/20"
                          : "border-zinc-200 bg-zinc-50 hover:-translate-y-0.5 hover:border-[#fdbe00]/60 dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-zinc-950 text-[10px] text-[#fdbe00]">
                          ✓
                        </span>
                      )}

                      <span
                        className={`text-[10px] font-black uppercase tracking-wider ${
                          isSelected
                            ? "text-zinc-700"
                            : "text-zinc-400"
                        }`}
                      >
                        {tier.badge}
                      </span>

                      <div className="mt-2 text-2xl font-black">
                        #{tier.rank}
                      </div>

                      <div
                        className={`mt-1 text-xs font-bold ${
                          isSelected
                            ? "text-zinc-800"
                            : "text-zinc-600 dark:text-zinc-300"
                        }`}
                      >
                        {tier.rank === 1
                          ? "Billboard Champion"
                          : tier.rank === 5
                            ? "Top 10"
                            : "Spotlight"}
                      </div>

                      <div className="mt-3 text-sm font-black">
                        ${tier.suggestedBid}
                        <span
                          className={`ml-1 text-[10px] font-semibold ${
                            isSelected
                              ? "text-zinc-700"
                              : "text-zinc-400"
                          }`}
                        >
                          suggested
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* BID CONTROL */}
            <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-5 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <label className="text-xs font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                    Your proposed bid
                  </label>

                  <p className="mt-1 text-xs text-zinc-500">
                    Adjust your amount to explore the estimate.
                  </p>
                </div>

                <div className="rounded-xl bg-[#fdbe00] px-3 py-2 text-xl font-black text-zinc-950">
                  ${customBid}
                </div>
              </div>

              <input
                type="range"
                min="10"
                max="500"
                step="5"
                value={customBid}
                onChange={(event) =>
                  setCustomBid(Number(event.target.value))
                }
                className="mt-5 h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-200 accent-[#fdbe00] dark:bg-zinc-700"
                aria-label="Proposed bid amount"
              />

              <div className="mt-2 flex justify-between text-[10px] font-bold text-zinc-400">
                <span>$10</span>
                <span>$250</span>
                <span>$500</span>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div className="flex flex-col justify-center lg:col-span-7">
            {/* PREVIEW HEADER */}
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-zinc-400">
                  Live estimate
                </p>

                <h3 className="mt-1 text-xl font-black text-zinc-950 dark:text-white">
                  Your potential reach
                </h3>
              </div>

              <div className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Interactive preview
              </div>
            </div>

            {/* MAIN METRIC */}
            <div className="relative overflow-hidden rounded-3xl bg-zinc-950 p-6 text-white shadow-xl sm:p-8">
              <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-[#fdbe00]/20 blur-3xl" />

              <div className="relative">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                    Estimated profile visits
                  </span>

                  <span className="rounded-lg bg-white/10 px-2 py-1 text-xs">
                    ↗
                  </span>
                </div>

                <div className="mt-4 flex items-end gap-3">
                  <span className="text-5xl font-black tracking-tight sm:text-6xl">
                    {formatNumber(estimatedVisits)}
                  </span>

                  <span className="mb-2 text-sm font-semibold text-zinc-400">
                    / month
                  </span>
                </div>

                <p className="mt-3 max-w-sm text-xs leading-5 text-zinc-400">
                  Estimated direct attention based on the selected ranking
                  and proposed bid amount.
                </p>

                <div className="mt-6 flex items-center gap-2">
                  <span className="rounded-full bg-[#fdbe00] px-2.5 py-1 text-[10px] font-black text-zinc-950">
                    #{activeTier.rank}
                  </span>

                  <span className="text-xs font-bold text-zinc-300">
                    {activeTier.label}
                  </span>
                </div>
              </div>
            </div>

            {/* SECONDARY METRICS */}
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center justify-between">
                  <span className="text-lg">↗</span>
                  <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                    Ad value
                  </span>
                </div>

                <p className="mt-3 text-2xl font-black text-zinc-950 dark:text-white">
                  ${formatNumber(equivalentAdSpend)}
                </p>

                <p className="mt-1 text-[11px] leading-4 text-zinc-500">
                  Estimated equivalent traffic cost
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center justify-between">
                  <span className="text-lg">⚡</span>
                  <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                    Multiplier
                  </span>
                </div>

                <p className="mt-3 text-2xl font-black text-zinc-950 dark:text-white">
                  {roiFactor}x
                </p>

                <p className="mt-1 text-[11px] leading-4 text-zinc-500">
                  Estimated attention-to-bid ratio
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <div className="flex items-center justify-between">
                  <span className="text-lg">✦</span>
                  <span className="text-[10px] font-black uppercase tracking-wider text-zinc-400">
                    Connections
                  </span>
                </div>

                <p className="mt-3 text-2xl font-black text-zinc-950 dark:text-white">
                  ~{formatNumber(estimatedConnections)}
                </p>

                <p className="mt-1 text-[11px] leading-4 text-zinc-500">
                  Illustrative potential discoveries
                </p>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-4 flex flex-col gap-4 rounded-2xl border border-[#fdbe00]/30 bg-[#fdbe00]/10 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Ready to get noticed?
                </p>

                <p className="mt-1 text-sm font-black text-zinc-950 dark:text-white">
                  Target #{activeTier.rank} with a ${customBid} bid
                </p>
              </div>

              <Link
                href="#create"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#fdbe00] px-5 py-3 text-xs font-black text-zinc-950 shadow-lg shadow-[#fdbe00]/20 transition hover:-translate-y-0.5 hover:bg-[#ffca28]"
              >
                Create your post
                <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <p className="mt-4 text-center text-[10px] leading-4 text-zinc-400">
              Estimates are illustrative and are not guaranteed results.
              Actual visibility depends on platform activity, ranking
              competition, and user engagement.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}