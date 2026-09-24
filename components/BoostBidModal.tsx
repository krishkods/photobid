"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface BoostBidModalProps {
  postId: string;
  handle: string;
  currentBid: number;
  isOpen: boolean;
  onClose: () => void;
  isOwner?: boolean;
}

const PRESET_AMOUNTS = [5, 10, 20, 50, 100];

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function BoostBidModal({
  postId,
  handle,
  currentBid,
  isOpen,
  onClose,
  isOwner = false,
}: BoostBidModalProps) {
  const [boostAmount, setBoostAmount] = useState<string>("10");
  const [expectedRank, setExpectedRank] = useState<number | null>(null);
  const [rankLoading, setRankLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    fetch("/api/auth/me")
      .then((res) => setAuthenticated(res.ok))
      .catch(() => setAuthenticated(false));
  }, [isOpen]);

  const numAmount = parseFloat(boostAmount) || 0;
  const newTotalBid = currentBid + numAmount;

  // Rank estimation
  useEffect(() => {
    if (!isOpen || numAmount <= 0) {
      setExpectedRank(null);
      return;
    }

    const timer = setTimeout(() => {
      setRankLoading(true);
      fetch(`/api/posts/rank?bid=${encodeURIComponent(newTotalBid)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (typeof data?.rank === "number") setExpectedRank(data.rank);
        })
        .catch(() => setExpectedRank(null))
        .finally(() => setRankLoading(false));
    }, 250);

    return () => clearTimeout(timer);
  }, [newTotalBid, isOpen, numAmount]);

  if (!isOpen) return null;

  async function handleProceed() {
    if (numAmount < 1.01) {
      setError("Minimum boost is $1.01.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/payments/boost", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          amount: numAmount,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Could not start checkout.");
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error("Missing checkout link.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment error occurred.");
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-sm text-white shadow-md shadow-orange-500/20">
              ⚡
            </span>
            <div>
              <h3 className="text-lg font-black tracking-tight text-zinc-950 dark:text-white">
                {isOwner ? "Boost Your Post Bid" : `Boost @${handle}'s Post`}
              </h3>
              <p className="text-[11px] font-semibold text-zinc-400">
                Add to the existing bid to climb higher on the Billboard
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        {/* Current vs New Bid Display */}
        <div className="mt-5 rounded-2xl border border-zinc-100 bg-zinc-50/70 p-4 dark:border-white/5 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-500 dark:text-zinc-400">Current Bid:</span>
            <span className="font-bold text-zinc-700 dark:text-zinc-300">
              {money.format(currentBid)}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-zinc-500 dark:text-zinc-400">Added Boost:</span>
            <span className="font-bold text-orange-600 dark:text-orange-400">
              +{money.format(numAmount)}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-zinc-200/80 pt-3 dark:border-white/10">
            <span className="text-xs font-bold text-zinc-900 dark:text-white">
              New Total Bid:
            </span>
            <span className="text-xl font-black text-fuchsia-600 dark:text-fuchsia-400">
              {money.format(newTotalBid)}
            </span>
          </div>
        </div>

        {/* Quick Amount Chips */}
        <div className="mt-4">
          <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Quick Boost Amount (USD):
          </label>
          <div className="mt-2 grid grid-cols-5 gap-1.5">
            {PRESET_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setBoostAmount(String(amt))}
                className={[
                  "rounded-xl py-2 text-xs font-black transition",
                  boostAmount === String(amt)
                    ? "bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:border-fuchsia-400 hover:bg-fuchsia-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300",
                ].join(" ")}
              >
                +${amt}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Input */}
        <div className="mt-3">
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-zinc-400">
              $
            </span>
            <input
              type="number"
              step="0.5"
              min="1.01"
              value={boostAmount}
              onChange={(e) => setBoostAmount(e.target.value)}
              placeholder="Custom amount (min $1.01)"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white pl-8 pr-4 text-sm font-bold text-zinc-900 outline-none transition focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-500/10 dark:border-white/10 dark:bg-zinc-800 dark:text-white"
            />
          </div>
        </div>

        {/* Estimated Rank Pill */}
        {expectedRank !== null && (
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500/10 via-orange-500/10 to-amber-500/10 p-3 text-xs font-bold text-zinc-800 dark:text-zinc-200">
            <span className="text-base">🚀</span>
            <span>
              Estimated Billboard Rank:{" "}
              <span className="text-fuchsia-600 dark:text-fuchsia-400">
                #{expectedRank}
              </span>
              {rankLoading && <span className="ml-1 opacity-60 font-normal">calculating…</span>}
            </span>
          </div>
        )}

        {error && (
          <div className="mt-3 rounded-xl bg-red-50 p-2.5 text-xs font-semibold text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-2">
          {authenticated === false ? (
            <Link
              href={`/login?redirect=/post/${postId}`}
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-zinc-950 text-xs font-bold text-white shadow-lg transition hover:bg-fuchsia-600 dark:bg-white dark:text-zinc-950"
            >
              Log in to Boost
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleProceed}
              disabled={loading || numAmount < 1.01}
              className="flex h-12 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-600 to-orange-500 text-xs font-black text-white shadow-lg shadow-fuchsia-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
            >
              {loading
                ? "Connecting to checkout…"
                : `Boost to ${money.format(newTotalBid)} ↗`}
            </button>
          )}

          <p className="text-center text-[10px] text-zinc-400">
            🔒 Powered by Dodo Payments. All bids & boosts are immediate, final, and non-refundable under our{" "}
            <Link href="/terms" target="_blank" className="underline hover:text-zinc-600 dark:hover:text-zinc-200">
              Terms
            </Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
