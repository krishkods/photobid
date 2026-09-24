"use client";

interface BiddingWarFlareProps {
  boostCount?: number;
  bid?: number;
  isHot?: boolean;
  size?: "sm" | "md";
}

export default function BiddingWarFlare({
  boostCount = 0,
  isHot = false,
  size = "md",
}: BiddingWarFlareProps) {
  const showWar = isHot || boostCount > 0;

  if (!showWar) return null;

  if (size === "sm") {
    return (
      <div className="inline-flex items-center gap-1 rounded-full border border-orange-500/50 bg-gradient-to-r from-orange-500 to-rose-600 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white shadow-md shadow-orange-500/30 animate-pulse">
        <span>🔥</span>
        <span>WAR</span>
        {boostCount > 0 && <span>({boostCount})</span>}
      </div>
    );
  }

  return (
    <div className="relative inline-flex items-center gap-1.5 rounded-full border border-orange-500/60 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-lg shadow-orange-500/30 animate-pulse">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-90"></span>
        <span className="relative inline-flex h-2 w-2 rounded-full bg-white"></span>
      </span>
      <span>🔥 BIDDING WAR</span>
      {boostCount > 0 && (
        <span className="border-l border-white/30 pl-1.5 font-bold">
          {boostCount} {boostCount === 1 ? "boost" : "boosts"}
        </span>
      )}
    </div>
  );
}
