"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { COUNTRIES, CountryData, getFlagUrl } from "@/lib/countries";

type CountryVoteModalProps = {
  open: boolean;
  onClose: () => void;
  defaultCountryCode?: string | null;
  onVoteSuccess?: () => void;
};

export default function CountryVoteModal({
  open,
  onClose,
  defaultCountryCode,
}: CountryVoteModalProps) {
  const [selectedCode, setSelectedCode] = useState<string>("US");
  const [searchQuery, setSearchQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [voterEmail, setVoterEmail] = useState("");
  const [voterName, setVoterName] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Set default country code if provided
  useEffect(() => {
    if (defaultCountryCode) {
      setSelectedCode(defaultCountryCode.toUpperCase());
    }
  }, [defaultCountryCode, open]);

  // Handle escape key
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  // Prevent background scrolling
  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [open]);

  // Handle click outside dropdown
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

  const selectedCountry = useMemo(() => {
    return (
      COUNTRIES.find((c) => c.code.toUpperCase() === selectedCode.toUpperCase()) ||
      COUNTRIES[0]
    );
  }, [selectedCode]);

  const filteredCountries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(query) ||
        c.code.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  async function handleVote() {
    if (!selectedCountry) {
      setNotice("Please select a country to vote for.");
      return;
    }

    setLoading(true);
    setNotice("");

    try {
      const response = await fetch("/api/payments/create-checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          countryCode: selectedCountry.code,
          countryName: selectedCountry.name,
          voterEmail: voterEmail.trim() || undefined,
          voterName: voterName.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not initialize vote checkout.");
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
          : "Could not start checkout. Please try again."
      );
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-md transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 flex max-h-[94vh] w-full max-w-lg flex-col overflow-y-auto rounded-[2rem] border border-zinc-200/90 bg-white p-4 shadow-2xl transition-all dark:border-white/10 dark:bg-[#0c0c0e] dark:text-white sm:rounded-[2.5rem] sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#b82a50]/10 text-lg font-bold text-[#b82a50] dark:bg-[#b82a50]/20 sm:h-10 sm:w-10 sm:rounded-2xl sm:text-xl">
              🏛️
            </span>
            <div className="min-w-0">
              <span className="block text-[9px] font-black uppercase tracking-widest text-[#b82a50] sm:text-[10px]">
                Global Nation Electoral Registry
              </span>
              <h2 className="text-lg font-black tracking-tight sm:text-2xl">
                Official Ballot Entry
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 sm:text-xs">
                Cast your vote to boost your country
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close vote modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white sm:h-9 sm:w-9"
          >
            ✕
          </button>
        </div>

        {/* Selected Country Banner */}
        <div className="relative mt-2 overflow-hidden rounded-3xl border border-zinc-200/80 bg-gradient-to-br from-fuchsia-50/70 via-violet-50/50 to-cyan-50/70 p-5 dark:border-white/10 dark:from-fuchsia-950/20 dark:via-violet-950/20 dark:to-cyan-950/20">
          <div className="flex items-center gap-4">
            <div className="relative h-14 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-black/10 shadow-md">
              <img
                src={getFlagUrl(selectedCountry.code)}
                alt={selectedCountry.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg">{selectedCountry.flagEmoji}</span>
                {/* <span className="text-xs font-bold uppercase tracking-wider text-[#b82a50] dark:text-fuchsia-400">
                  {selectedCountry.code}
                </span> */}
              </div>
              <h3 className="text-xl font-black tracking-tight">
                {selectedCountry.name}
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300">
                Will receive <span className="font-bold text-emerald-600 dark:text-emerald-400">+1 Vote</span> upon payment
              </p>
            </div>
          </div>
        </div>

        {/* Country Selector Dropdown */}
        <div className="relative mt-5" ref={dropdownRef}>
          <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Select Country
          </label>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="mt-1.5 flex w-full items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-left font-semibold text-zinc-900 shadow-sm transition hover:border-fuchsia-400 dark:border-white/10 dark:bg-zinc-900 dark:text-white"
          >
            <div className="flex items-center gap-3">
              <img
                src={getFlagUrl(selectedCountry.code)}
                alt={selectedCountry.name}
                className="h-5 w-7 rounded object-cover shadow-xs"
              />
              <span className="text-sm font-bold">{selectedCountry.name}</span>
              <span className="text-xs text-zinc-400">({selectedCountry.code})</span>
            </div>
            <span className="text-xs text-zinc-400">
              {dropdownOpen ? "▲" : "▼"}
            </span>
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 right-0 top-full z-20 mt-2 max-h-60 overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-2 shadow-2xl backdrop-blur-xl dark:border-white/15 dark:bg-[#121216]">
              <div className="sticky top-0 bg-white p-1 dark:bg-[#121216]">
                <input
                  type="text"
                  placeholder="Search countries..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-900 outline-none transition focus:border-[#b82a50] dark:border-white/10 dark:bg-zinc-800 dark:text-white"
                />
              </div>

              <div className="mt-1 space-y-0.5">
                {filteredCountries.length > 0 ? (
                  filteredCountries.map((country) => (
                    <button
                      key={country.code}
                      type="button"
                      onClick={() => {
                        setSelectedCode(country.code);
                        setDropdownOpen(false);
                        setSearchQuery("");
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                        selectedCode.toUpperCase() === country.code.toUpperCase()
                          ? "bg-[#b82a50]/10 font-bold text-[#b82a50] dark:bg-[#b82a50]/20 dark:text-fuchsia-300"
                          : "hover:bg-zinc-100 dark:hover:bg-white/5"
                      }`}
                    >
                      <img
                        src={getFlagUrl(country.code)}
                        alt={country.name}
                        className="h-4 w-6 rounded object-cover shadow-xs"
                      />
                      <span className="flex-1 truncate">{country.name}</span>
                      <span className="text-[10px] text-zinc-400">{country.code}</span>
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

        {/* Pricing Card */}
        <div className="mt-5 rounded-2xl border border-zinc-200/80 bg-zinc-50 p-4 dark:border-white/10 dark:bg-zinc-900/50">
          <div className="flex items-center justify-between text-sm font-bold text-zinc-950 dark:text-white">
            <span>Vote Price</span>
            <span className="text-base font-black text-[#b82a50] dark:text-fuchsia-400">
              $1.00 USD
            </span>
          </div>
          <p className="mt-1 text-[11px] text-zinc-500 dark:text-zinc-400">
            * Exactly $1.00 per vote via secure checkout. No additional platform fees.
          </p>
        </div>

        {/* Optional Voter Receipt Info */}
        <div className="mt-5 space-y-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Email Address <span className="font-normal text-zinc-400">(Optional - for payment receipt)</span>
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={voterEmail}
              onChange={(e) => setVoterEmail(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-[#b82a50] dark:border-white/10 dark:bg-zinc-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Voter Name / Shoutout <span className="font-normal text-zinc-400">(Optional)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. Alex"
              value={voterName}
              onChange={(e) => setVoterName(e.target.value)}
              maxLength={80}
              className="mt-1 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-[#b82a50] dark:border-white/10 dark:bg-zinc-900 dark:text-white"
            />
          </div>
        </div>

        {/* Notice/Error */}
        {notice && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600 dark:bg-red-500/10 dark:text-red-400">
            {notice}
          </div>
        )}

        {/* Submit Button */}
        <div className="mt-6">
          <button
            type="button"
            onClick={handleVote}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-zinc-950 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#b82a50] disabled:opacity-50 dark:bg-white dark:text-zinc-950 dark:hover:bg-[#b82a50] dark:hover:text-white"
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Preparing Secure Checkout…
              </>
            ) : (
              <>
                <span>Vote for {selectedCountry.name}</span>
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-black dark:bg-zinc-900/30">
                  Pay $1
                </span>
                <span>↗</span>
              </>
            )}
          </button>
          <p className="mt-2 text-center text-[10px] text-zinc-400">
            Powered by Dodo Payments • Bank-grade encryption • Instant live vote update
          </p>
        </div>
      </div>
    </div>
  );
}
