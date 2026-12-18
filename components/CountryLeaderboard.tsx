"use client";

import { useEffect, useMemo, useState } from "react";
import { getFlagUrl, WORLD_REGIONS, WorldRegion } from "@/lib/countries";
import OfficialVoteStation from "@/components/OfficialVoteStation";
import { Search } from "lucide-react";

export type RankedCountry = {
  rank: number;
  code: string;
  name: string;
  flagEmoji: string;
  region: WorldRegion;
  flagUrl: string;
  votes: number;
  totalAmountUsd: number;
  lastVotedAt: string | null;
};

type CountryLeaderboardProps = {
  onSelectCountryToVote?: (code: string) => void;
};

export default function CountryLeaderboard({
  onSelectCountryToVote,
}: CountryLeaderboardProps) {
  const [countries, setCountries] = useState<RankedCountry[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<"All" | WorldRegion>("All");
  const [activeCountryCode, setActiveCountryCode] = useState<string>("US");

  const fetchRankings = async () => {
    try {
      const res = await fetch("/api/countries", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCountries(data.countries || []);
        setTotalVotes(data.totalVotes || 0);
      }
    } catch (err) {
      console.error("Could not load rankings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchRankings();
    // Auto-refresh every 12 seconds
    const interval = setInterval(() => {
      void fetchRankings();
    }, 12_000);
    return () => clearInterval(interval);
  }, []);

  const topThree = useMemo(() => {
    return countries.slice(0, 3);
  }, [countries]);

  const filteredCountries = useMemo(() => {
    let list = countries;

    if (selectedRegion !== "All") {
      list = list.filter((c) => c.region === selectedRegion);
    }

    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.code.toLowerCase().includes(q)
      );
    }

    return list;
  }, [countries, selectedRegion, search]);

  const handleSelectCountry = (code: string) => {
    setActiveCountryCode(code);
    if (onSelectCountryToVote) {
      onSelectCountryToVote(code);
    }
    // Smooth scroll to Official Vote Station
    const station = document.getElementById("official-voting-station");
    if (station) {
      station.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="w-full space-y-14">
      {/* 1. SEPARATE OFFICIAL VOTE COMPONENT ON TOP OF LIST */}
      {/* <OfficialVoteStation
        selectedCountryCode={activeCountryCode}
        onCountryChange={(code) => setActiveCountryCode(code)}
      /> */}

      {/* 2. Podium Top 3 Showcase (Clean Official Display, No Buttons) */}
      {topThree.length >= 3 && (
        <div className="relative mx-auto w-full max-w-5xl">
          <div className="mb-6 text-center">
            
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              Current World Leaders
            </h2>
          </div>

          <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
            {/* #2 Silver */}
            <div className="order-1">
              <PodiumCard
                country={topThree[1]}
                place={2}
                badgeColor="bg-slate-300 text-slate-800 dark:bg-slate-700 dark:text-slate-100"
                borderColor="border-slate-300/80 dark:border-slate-700/80"
                gradient="from-slate-100 to-zinc-100 dark:from-slate-900/50 dark:to-zinc-900/50"
                onClick={() => handleSelectCountry(topThree[1].code)}
              />
            </div>

            {/* #1 Gold */}
            <div className="order-2 -translate-y-2 sm:-translate-y-4">
              <PodiumCard
                country={topThree[0]}
                place={1}
                badgeColor="bg-amber-400 text-amber-950 shadow-amber-500/40"
                borderColor="border-amber-400/90 dark:border-amber-500/50"
                gradient="from-amber-100/70 via-yellow-50 to-orange-100/70 dark:from-amber-950/40 dark:via-yellow-950/30 dark:to-orange-950/30"
                isFirst
                onClick={() => handleSelectCountry(topThree[0].code)}
              />
            </div>

            {/* #3 Bronze */}
            <div className="order-3">
              <PodiumCard
                country={topThree[2]}
                place={3}
                badgeColor="bg-amber-700 text-amber-100"
                borderColor="border-amber-700/60 dark:border-amber-800/60"
                gradient="from-orange-100/60 to-zinc-100 dark:from-orange-950/30 dark:to-zinc-900/40"
                onClick={() => handleSelectCountry(topThree[2].code)}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. Leaderboard Controls (Search & Region Filter Tabs) */}
      <div className="mx-auto w-full max-w-5xl rounded-3xl border border-zinc-200/80 bg-white/80 p-4 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/70 sm:rounded-[2rem] sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} strokeWidth={2} />
            <input
              type="text"
              placeholder="Search 196+ countries..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-9 text-xs font-semibold text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white dark:border-white/10 dark:bg-zinc-800/80 dark:text-white dark:focus:bg-zinc-800 sm:rounded-2xl sm:py-3 sm:pl-11 sm:pr-4"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-xs font-bold text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                ✕
              </button>
            )}
          </div>

          {/* Region Tabs (Scrollable on small mobile) */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-white/10 dark:bg-zinc-800/70 sm:flex-wrap sm:rounded-2xl">
            {WORLD_REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition sm:rounded-xl sm:px-3 sm:text-xs ${
                  selectedRegion === region
                    ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-700 dark:text-white"
                    : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        {/* Global Stats bar */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/70 pt-3 text-[11px] text-zinc-500 dark:border-white/10 dark:text-zinc-400 sm:mt-4 sm:pt-4 sm:text-xs">
          <p>
            Showing <span className="font-bold text-zinc-900 dark:text-white">{filteredCountries.length}</span> countries
            {selectedRegion !== "All" && ` in ${selectedRegion}`}
          </p>
          <div className="flex items-center gap-4">
            <p>
              Total Votes Cast: <span className="font-black text-zinc-900 dark:text-white">{totalVotes.toLocaleString()}</span>
            </p>
          </div>
        </div>
      </div>

      {/* 4. Leaderboard Table / Cards */}
      <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-zinc-200/80 bg-white/90 shadow-xl backdrop-blur-2xl dark:border-white/10 dark:bg-zinc-950/70 sm:rounded-[2.5rem]">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-center sm:p-16">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-zinc-950 border-t-transparent dark:border-white sm:h-8 sm:w-8 sm:border-3" />
            <p className="mt-4 text-xs font-semibold text-zinc-500 sm:text-sm">
              Loading global country rankings…
            </p>
          </div>
        ) : filteredCountries.length === 0 ? (
          <div className="p-10 text-center sm:p-16">
            <p className="text-3xl">🌍</p>
            <h3 className="mt-3 text-base font-bold sm:text-lg">No countries found</h3>
            <p className="mt-1 text-xs text-zinc-500">
              Try searching with another country name or selecting another world region.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-200/60 dark:divide-white/[0.06]">
            {filteredCountries.map((c) => {
              const isSelected = activeCountryCode.toUpperCase() === c.code.toUpperCase();
              const votePercentage = totalVotes > 0 ? (c.votes / totalVotes) * 100 : 0;
              return (
                <div
                  key={c.code}
                  onClick={() => handleSelectCountry(c.code)}
                  className={`group relative flex cursor-pointer items-center justify-between gap-3 overflow-hidden px-3.5 py-3 transition sm:gap-4 sm:p-5 ${
                    isSelected
                      ? "bg-zinc-100/90 dark:bg-white/[0.06]"
                      : "hover:bg-zinc-50/80 dark:hover:bg-white/[0.02]"
                  }`}
                  title={`Click to select ${c.name} in voting desk`}
                >
                  {/* Vote Percentage Filler Bar in #b82a50 */}
                  {c.votes > 0 && (
                    <div
                      className="pointer-events-none absolute inset-y-0 left-0 bg-[#b82a50]/15 transition-all duration-700 ease-out dark:bg-[#b82a50]/25"
                      style={{ width: `${Math.max(votePercentage, 0.5)}%` }}
                    />
                  )}

                  {/* Left: Rank, Flag, Name, Region */}
                  <div className="relative z-10 flex min-w-0 flex-1 items-center gap-2.5 sm:gap-4">
                    {/* Rank Number */}
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center font-black text-xs sm:h-10 sm:w-10 sm:text-sm">
                      {c.rank === 1 ? (
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400 font-black text-amber-950 shadow-sm sm:h-9 sm:w-9 sm:rounded-xl sm:shadow-md">
                          #1
                        </span>
                      ) : c.rank === 2 ? (
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-300 font-black text-slate-800 shadow-sm dark:bg-slate-700 dark:text-slate-100 sm:h-9 sm:w-9 sm:rounded-xl sm:shadow-md">
                          #2
                        </span>
                      ) : c.rank === 3 ? (
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-700 font-black text-amber-100 shadow-sm sm:h-9 sm:w-9 sm:rounded-xl sm:shadow-md">
                          #3
                        </span>
                      ) : (
                        <span className="font-bold text-zinc-400 text-xs sm:text-sm">
                          #{c.rank}
                        </span>
                      )}
                    </div>

                    {/* Country Flag Image */}
                    <div className="relative h-7 w-10 flex-shrink-0 overflow-hidden rounded-md border border-black/10 shadow-2xs sm:h-10 sm:w-14 sm:rounded-lg sm:shadow-xs">
                      <img
                        src={getFlagUrl(c.code)}
                        alt={c.name}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    {/* Country Name, Code, Region */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 sm:gap-2">
                        <span className="truncate text-xs font-black tracking-tight text-zinc-950 dark:text-white sm:text-sm">
                          {c.name}
                        </span>
                        <span className="text-xs shrink-0">{c.flagEmoji}</span>
                        <span className="hidden rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[9px] font-bold text-zinc-500 dark:border-white/10 dark:bg-zinc-800/60 dark:text-zinc-400 sm:inline-block">
                          {c.region}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-zinc-400 sm:text-[11px]">
                        <span className="uppercase">{c.code}</span>
                        <span className="sm:hidden">• {c.region}</span>
                        {c.votes > 0 && (
                          <>
                            <span>•</span>
                            <span className="truncate text-zinc-500 dark:text-zinc-300 font-medium">
                              {votePercentage.toFixed(1)}%
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Votes Count & Status (Compact and aligned on mobile) */}
                  <div className="relative z-10 flex shrink-0 items-center gap-2.5 sm:gap-4">
                    <div className="text-right">
                      <div className="flex items-baseline justify-end gap-1">
                        <span className="text-sm font-black tabular-nums text-zinc-950 dark:text-white sm:text-base">
                          {c.votes.toLocaleString()}
                        </span>
                        <span className="text-[10px] font-medium text-zinc-400 sm:text-xs">
                          {c.votes === 1 ? "vote" : "votes"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-zinc-200 bg-white text-[10px] font-bold text-zinc-500 transition group-hover:border-zinc-900 group-hover:text-zinc-950 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-400 dark:group-hover:border-white dark:group-hover:text-white sm:h-7 sm:w-7 sm:text-xs">
                        →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function PodiumCard({
  country,
  place,
  badgeColor,
  borderColor,
  gradient,
  onClick,
}: {
  country?: RankedCountry;
  place: number;
  badgeColor: string;
  borderColor: string;
  gradient: string;
  isFirst?: boolean;
  onClick: () => void;
}) {
  if (!country) return null;
return (
  <div
    onClick={onClick}
    className={`group relative cursor-pointer overflow-hidden rounded-2xl border bg-gradient-to-b ${gradient} ${borderColor} p-3 text-center shadow-md backdrop-blur-xl transition hover:-translate-y-1`}
    title={`Click to select ${country.name} on official ballot`}
  >
    {/* Rank */}
    <span
      className={`mx-auto flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black ${badgeColor}`}
    >
      #{place}
    </span>

    {/* Flag */}
    <div className="mx-auto mt-2 h-9 w-14 overflow-hidden rounded-md border border-black/10">
      <img
        src={getFlagUrl(country.code)}
        alt={country.name}
        className="h-full w-full object-cover"
      />
    </div>

    {/* Country */}
    <div className="mt-2">
      <div className="flex items-center justify-center gap-1">
        <h3 className="text-sm font-black tracking-tight text-zinc-950 dark:text-white">
          {country.name}
        </h3>
        <span className="text-xs">{country.flagEmoji}</span>
      </div>

      <p className="text-[8px] font-semibold uppercase tracking-wider text-zinc-400">
        {country.code} • {country.region}
      </p>
    </div>

    {/* Votes */}
    <div className="mt-2 rounded-lg bg-white/70 py-1.5 dark:bg-black/30">
      <p className="text-lg font-black tabular-nums text-zinc-950 dark:text-white">
        {country.votes.toLocaleString()}
      </p>
      <p className="text-[8px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
        Votes
      </p>
    </div>
  </div>
);}