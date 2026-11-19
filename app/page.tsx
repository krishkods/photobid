"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import CountryLeaderboard from "@/components/CountryLeaderboard";
import CountryVoteModal from "@/components/CountryVoteModal";
import CountryTicker from "@/components/CountryTicker";

export default function Home() {
  const [darkMode, setDarkMode] = useState(false);
  const [voteModalOpen, setVoteModalOpen] = useState(false);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const handleOpenVote = (countryCode?: string) => {
    setSelectedCountryCode(countryCode || null);
    setVoteModalOpen(true);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa] text-zinc-950 transition-colors duration-500 dark:bg-[#08080a] dark:text-white">
      {/* Country Vote Modal */}
      <CountryVoteModal
        open={voteModalOpen}
        onClose={() => setVoteModalOpen(false)}
        defaultCountryCode={selectedCountryCode}
      />

      {/* Ambient Background Glows */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[550px] w-[550px] rounded-full bg-fuchsia-300/20 blur-[140px] dark:bg-fuchsia-700/10" />
      <div className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-cyan-300/20 blur-[140px] dark:bg-cyan-700/10" />
      <div className="pointer-events-none absolute left-1/2 top-[650px] h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-violet-300/10 blur-[160px] dark:bg-violet-700/10" />

      {/* Live Ranking Ticker */}
      <CountryTicker onOpenVoteModal={() => handleOpenVote()} />

      {/* Navbar */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between border-b border-zinc-200/60 px-6 py-5 dark:border-white/[0.07] lg:px-10">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-[-0.05em]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-fuchsia-500 to-violet-600 text-lg shadow-md">
            🌍
          </span>
          <span>
            RateMyCountry<span className="text-fuchsia-500">.lol</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-8 text-sm font-semibold text-zinc-500 dark:text-zinc-400 md:flex">
          <Link href="#leaderboard" className="transition hover:text-fuchsia-500">
            Leaderboard
          </Link>
          <Link href="#how-it-works" className="transition hover:text-fuchsia-500">
            How It Works
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle colour theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white/60 text-lg transition hover:scale-105 dark:border-white/10 dark:bg-white/5"
          >
            {darkMode ? "☀" : "☾"}
          </button>

          <button
            type="button"
            onClick={() => handleOpenVote()}
            className="rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-black text-white shadow-md transition hover:-translate-y-0.5 hover:bg-fuchsia-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 sm:text-sm"
          >
            Vote for Country ↗
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-10 pt-12 text-center sm:px-6 sm:pt-16 lg:pb-16 lg:pt-16">
        {/* Tag */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/70 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-zinc-700 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300">
          <span>🏆</span>
          <span>THE GLOBAL NATION LEADERBOARD</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl font-black leading-tight tracking-[-0.06em] sm:text-5xl lg:text-6xl">
          Which Country Rules{" "}
          <span className="bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 bg-clip-text text-transparent">
            the World?
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-zinc-600 dark:text-zinc-400 sm:text-base">
          Cast your vote to boost your nation to the top of the global leaderboard.
          Every vote is $1.00 fixed. No signup needed.
        </p>

        {/* CTA Buttons */}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => handleOpenVote()}
            className="rounded-full bg-zinc-950 px-7 py-3.5 text-sm font-black text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-fuchsia-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Vote for your Country ($1) ↗
          </button>

          <Link
            href="#leaderboard"
            className="rounded-full border border-zinc-200 bg-white/70 px-6 py-3.5 text-sm font-bold backdrop-blur-xl transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/10"
          >
            Explore Leaderboard ↓
          </Link>
        </div>

        {/* Price Pill */}
        <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-2xl border border-zinc-200/80 bg-white/80 px-4 py-2 text-xs font-bold text-zinc-700 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-200">
          <span className="text-emerald-500 font-bold">✔</span>
          <span>$1.00 per Vote</span>
          <span className="text-zinc-300 dark:text-zinc-700">•</span>
          <span className="font-normal text-zinc-500 dark:text-zinc-400">Push your country to #1</span>
        </div>
      </section>

      {/* Global Leaderboard Section */}
      <section
        id="leaderboard"
        className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-10"
      >
        <CountryLeaderboard onSelectCountryToVote={handleOpenVote} />
      </section>

      {/* How It Works Section */}
      <section
        id="how-it-works"
        className="relative z-10 mx-auto max-w-7xl border-t border-zinc-200/60 px-6 py-24 dark:border-white/10 lg:px-10"
      >
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-500">
            Friction-Free Voting
          </p>
          <h2 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
            How Country Voting Works
          </h2>
          <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
            Three simple steps to rank your nation on the global leaderboard.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Pick Your Country",
              description:
                "Click Vote and select your country from 240+ world countries using the searchable picker.",
              icon: "🗺️",
            },
            {
              step: "02",
              title: "Pay $1.00 Securely",
              description:
                "Each vote is a $1.00 fixed bid towards your country's ranking on the leaderboard.",
              icon: "💳",
            },
            {
              step: "03",
              title: "Watch It Climb",
              description:
                "Your vote is instantly added to your country's score. Watch your nation rise on the global leaderboard!",
              icon: "🚀",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="group relative overflow-hidden rounded-[2rem] border border-zinc-200/80 bg-white/80 p-8 shadow-sm backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:border-fuchsia-300 hover:shadow-xl dark:border-white/10 dark:bg-zinc-900/60"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xl">{item.icon}</span>
                <span className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-zinc-400 dark:border-white/10 dark:bg-zinc-800">
                  Step {item.step}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-black tracking-tight text-zinc-950 dark:text-white">
                {item.title}
              </h3>
              <p className="mt-3 text-xs leading-6 text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={() => handleOpenVote()}
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-fuchsia-600 to-violet-600 px-5 py-3.5 text-xs font-black text-white shadow-2xl transition hover:scale-105 active:scale-95 sm:text-sm"
        >
          <span>🗳️ Vote for Your Country</span>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
            $1
          </span>
        </button>
      </div>
    </main>
  );
}
