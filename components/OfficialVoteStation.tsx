"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  COUNTRIES,
  CountryData,
  getFlagUrl,
  VOTER_TITLES,
  WORLD_REGIONS,
  WorldRegion,
} from "@/lib/countries";

type OfficialVoteStationProps = {
  selectedCountryCode?: string | null;
  onCountryChange?: (code: string) => void;
};

export default function OfficialVoteStation({
  selectedCountryCode,
  onCountryChange,
}: OfficialVoteStationProps) {
  const [selectedRegion, setSelectedRegion] = useState<"All" | WorldRegion>("All");
  const [selectedCode, setSelectedCode] = useState<string>("US");
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [voterTitle, setVoterTitle] = useState<string>("Citizen");
  const [customTitle, setCustomTitle] = useState("");
  const [isCustomTitle, setIsCustomTitle] = useState(false);
  const [voterName, setVoterName] = useState("");
  const [voterEmail, setVoterEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sync if selectedCountryCode changes from outside (e.g., clicking on leaderboard)
  useEffect(() => {
    if (selectedCountryCode) {
      setSelectedCode(selectedCountryCode.toUpperCase());
      const country = COUNTRIES.find(
        (c) => c.code.toUpperCase() === selectedCountryCode.toUpperCase()
      );
      if (country) {
        setSelectedRegion(country.region);
      }
    }
  }, [selectedCountryCode]);

  // Click outside listener for country dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    if (dropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  const selectedCountry: CountryData = useMemo(() => {
    return (
      COUNTRIES.find((c) => c.code.toUpperCase() === selectedCode.toUpperCase()) ||
      COUNTRIES[0]
    );
  }, [selectedCode]);

  const filteredCountries = useMemo(() => {
    let list = COUNTRIES;
    if (selectedRegion !== "All") {
      list = list.filter((c) => c.region === selectedRegion);
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [selectedRegion, searchQuery]);

  const handleSelectCountry = (code: string) => {
    setSelectedCode(code);
    setDropdownOpen(false);
    setSearchQuery("");
    if (onCountryChange) {
      onCountryChange(code);
    }
  };

  const handleCastBallot = async () => {
    setLoading(true);
    setNotice("");

    const effectiveTitle = isCustomTitle ? customTitle.trim() || "Citizen" : voterTitle;

    try {
      const response = await fetch("/api/payments/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          countryCode: selectedCountry.code,
          countryName: selectedCountry.name,
          voterTitle: effectiveTitle,
          voterName: voterName.trim() || undefined,
          voterEmail: voterEmail.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not register official ballot.");
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        throw new Error("No checkout URL returned.");
      }
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : "Failed to initialize official ballot. Please retry."
      );
      setLoading(false);
    }
  };

  const activeTitle = isCustomTitle ? customTitle || "Citizen" : voterTitle;

  return (
    <section
      id="official-voting-station"
      className="relative mx-auto w-full max-w-5xl overflow-hidden rounded-[2.5rem] border border-zinc-200/90 bg-white shadow-2xl transition-all dark:border-white/10 dark:bg-[#0d0d11]"
    >
      {/* Official Top Banner */}
      <div className="relative border-b border-zinc-200/80 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 px-6 py-4 text-white dark:border-white/10 sm:px-8 sm:py-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400/20 text-xl text-amber-400 shadow-inner">
              🏛️
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-[0.25em] text-amber-400">
                  OFFICIAL WORLD VOTING STATION
                </span>
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <h2 className="text-lg font-black tracking-tight text-white sm:text-xl">
                Global Nation Electoral Registry
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-300 backdrop-blur-md">
              Session 2026 • Verified Ballot
            </span>
          </div>
        </div>
      </div>

      {/* Main Official Ballot Form & Credentials Preview */}
      <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:gap-10">
        {/* Left Column: Form Controls (7 cols) */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Region of the World Selector */}
          <div>
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-black uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                1. Select Region of the World
              </label>
              <span className="text-[10px] font-bold text-zinc-400">
                {selectedRegion === "All" ? "All 5 Continents" : `${selectedRegion} Region`}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1.5">
              {WORLD_REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => {
                    setSelectedRegion(region);
                    // If current selected country does not belong to new region, pick the first from that region
                    if (region !== "All") {
                      const firstInRegion = COUNTRIES.find((c) => c.region === region);
                      if (firstInRegion && selectedCountry.region !== region) {
                        handleSelectCountry(firstInRegion.code);
                      }
                    }
                  }}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    selectedRegion === region
                      ? "bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950"
                      : "border border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-100 dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-400 dark:hover:bg-zinc-800"
                  }`}
                >
                  {region === "All" && "🌐 "}
                  {region === "Africa" && "🌍 "}
                  {region === "Americas" && "🌎 "}
                  {region === "Asia" && "🌏 "}
                  {region === "Europe" && "🏛️ "}
                  {region === "Oceania" && "🏝️ "}
                  {region}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Choose Country Combobox */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-[11px] font-black uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
              2. Select Country to Represent &amp; Vote
            </label>

            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="mt-2 flex w-full items-center justify-between rounded-2xl border border-zinc-300/80 bg-white px-4 py-3 text-left shadow-sm transition hover:border-zinc-500 focus:outline-none dark:border-white/15 dark:bg-zinc-900"
            >
              <div className="flex items-center gap-3">
                <img
                  src={getFlagUrl(selectedCountry.code)}
                  alt={selectedCountry.name}
                  className="h-6 w-9 rounded-md object-cover shadow-xs border border-black/10"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-zinc-950 dark:text-white">
                      {selectedCountry.name}
                    </span>
                    <span className="text-xs">{selectedCountry.flagEmoji}</span>
                  </div>
                  <span className="text-[10px] font-semibold text-zinc-400">
                    ISO: {selectedCountry.code} • Region: {selectedCountry.region}
                  </span>
                </div>
              </div>
              <span className="text-xs text-zinc-400">
                {dropdownOpen ? "▲" : "▼"}
              </span>
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 right-0 top-full z-30 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-2 shadow-2xl backdrop-blur-2xl dark:border-white/15 dark:bg-[#121217]">
                <div className="sticky top-0 bg-white p-1 dark:bg-[#121217]">
                  <input
                    type="text"
                    placeholder={`Search ${selectedRegion !== "All" ? selectedRegion : ""} countries...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-900 outline-none transition focus:border-zinc-900 dark:border-white/10 dark:bg-zinc-800 dark:text-white"
                  />
                </div>

                <div className="mt-1 space-y-0.5">
                  {filteredCountries.length > 0 ? (
                    filteredCountries.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleSelectCountry(c.code)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                          selectedCode.toUpperCase() === c.code.toUpperCase()
                            ? "bg-zinc-900 text-white font-bold dark:bg-white dark:text-zinc-950"
                            : "hover:bg-zinc-100 dark:hover:bg-white/5 text-zinc-700 dark:text-zinc-200"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={getFlagUrl(c.code)}
                            alt={c.name}
                            className="h-4 w-6 rounded object-cover shadow-xs border border-black/10"
                          />
                          <span className="truncate">{c.name}</span>
                          <span className="text-[10px] opacity-60">({c.code})</span>
                        </div>
                        <span className="text-[10px] opacity-70">{c.region}</span>
                      </button>
                    ))
                  ) : (
                    <p className="p-3 text-center text-xs text-zinc-400">
                      No country found matching &ldquo;{searchQuery}&rdquo;
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 3. Official Title & Representative Name */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                3. Choose Official Title
              </label>

              {!isCustomTitle ? (
                <div className="mt-2">
                  <select
                    value={voterTitle}
                    onChange={(e) => {
                      if (e.target.value === "custom") {
                        setIsCustomTitle(true);
                      } else {
                        setVoterTitle(e.target.value);
                      }
                    }}
                    className="w-full rounded-2xl border border-zinc-300/80 bg-white px-4 py-3 text-xs font-bold text-zinc-900 shadow-sm outline-none transition focus:border-zinc-900 dark:border-white/15 dark:bg-zinc-900 dark:text-white"
                  >
                    {VOTER_TITLES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                    <option value="custom">+ Custom Title...</option>
                  </select>
                </div>
              ) : (
                <div className="mt-2 flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Enter Custom Title"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    maxLength={40}
                    autoFocus
                    className="flex-1 rounded-2xl border border-zinc-300 bg-white px-3.5 py-3 text-xs font-bold text-zinc-900 outline-none transition focus:border-zinc-900 dark:border-white/15 dark:bg-zinc-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setIsCustomTitle(false)}
                    className="rounded-xl border border-zinc-200 px-3 py-2 text-xs font-bold text-zinc-500 hover:bg-zinc-100 dark:border-white/10 dark:text-zinc-400"
                  >
                    Preset
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[11px] font-black uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
                4. Representative / Voter Name
              </label>
              <input
                type="text"
                placeholder="e.g. Jane Doe (or Anonymous)"
                value={voterName}
                onChange={(e) => setVoterName(e.target.value)}
                maxLength={60}
                className="mt-2 w-full rounded-2xl border border-zinc-300/80 bg-white px-4 py-3 text-xs font-bold text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 dark:border-white/15 dark:bg-zinc-900 dark:text-white"
              />
            </div>
          </div>

          {/* 5. Optional Email for Official Receipt */}
          <div>
            <label className="block text-[11px] font-black uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
              5. Email for Official Receipt <span className="font-normal text-zinc-400">(Optional)</span>
            </label>
            <input
              type="email"
              placeholder="delegate@example.com"
              value={voterEmail}
              onChange={(e) => setVoterEmail(e.target.value)}
              className="mt-2 w-full rounded-2xl border border-zinc-300/80 bg-white px-4 py-3 text-xs font-bold text-zinc-900 shadow-sm outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 dark:border-white/15 dark:bg-zinc-900 dark:text-white"
            />
          </div>

          {notice && (
            <div className="rounded-2xl bg-red-50 p-3.5 text-xs font-bold text-red-600 dark:bg-red-500/10 dark:text-red-400">
              {notice}
            </div>
          )}
        </div>

        {/* Right Column: Official Ballot Credentials Card & Action (5 cols) */}
        <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/90 bg-gradient-to-br from-zinc-50 via-white to-zinc-100/70 p-6 shadow-sm dark:border-white/10 dark:from-zinc-900/60 dark:via-zinc-900/40 dark:to-zinc-950/80 sm:p-7 lg:col-span-5">
          <div>
            {/* Header of Certificate */}
            <div className="flex items-center justify-between border-b border-zinc-200/80 pb-3 dark:border-white/10">
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
                BALLOT CERTIFICATE
              </span>
              <span className="rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
                1 VOTE WEIGHT
              </span>
            </div>

            {/* Credential Body */}
            <div className="mt-5 text-center">
              <div className="mx-auto h-20 w-32 overflow-hidden rounded-xl border border-black/15 shadow-md">
                <img
                  src={getFlagUrl(selectedCountry.code)}
                  alt={selectedCountry.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-4">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-600 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300">
                  <span>{selectedCountry.flagEmoji}</span>
                  <span>{selectedCountry.region} Region</span>
                </div>

                <h3 className="mt-2 text-2xl font-black tracking-tight text-zinc-950 dark:text-white">
                  {selectedCountry.name}
                </h3>
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                  CODE: {selectedCountry.code}
                </p>
              </div>

              {/* Delegate Representation Tag */}
              <div className="mt-4 rounded-2xl border border-dashed border-zinc-300 bg-white/70 p-3 text-xs dark:border-white/15 dark:bg-zinc-800/50">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Cast By Delegate
                </p>
                <p className="font-black text-zinc-900 dark:text-white">
                  {activeTitle} {voterName.trim() ? `• ${voterName.trim()}` : ""}
                </p>
                <p className="mt-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  +1 Guaranteed Vote towards #{selectedCountry.name}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Action Area */}
          <div className="mt-6 border-t border-zinc-200/80 pt-4 dark:border-white/10">
            <div className="flex items-center justify-between pb-3 text-xs">
              <span className="font-bold text-zinc-500">Official Vote Bid:</span>
              <span className="text-sm font-black text-zinc-950 dark:text-white">
                $1.00 USD
              </span>
            </div>

            <button
              type="button"
              onClick={handleCastBallot}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-950 py-4 text-xs font-black uppercase tracking-wider text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-fuchsia-600 disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Generating Official Ballot…
                </>
              ) : (
                <>
                  <span>Cast Official Ballot for {selectedCountry.name}</span>
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-black dark:bg-zinc-900/30">
                    $1
                  </span>
                  <span>↗</span>
                </>
              )}
            </button>

            <p className="mt-2 text-center text-[10px] text-zinc-400">
              * Secure 256-bit checkout via Dodo Payments • +$0.49 platform processing fee added at checkout
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
