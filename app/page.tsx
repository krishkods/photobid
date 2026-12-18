"use client";

<<<<<<< HEAD
import { useState } from "react";
import Image from "next/image";
import SocialInput from "@/components/SocialInput";
import RankingShowcase from "@/components/RankingShowcase";
import MidnightCountdown from "@/components/MidnightCountdown";
import CategoryMonopolyShowcase from "@/components/CategoryMonopolyShowcase";
import CreatorStudio from "@/components/CreatorStudio";
import CreatorStudioFloatingButton from "@/components/CreatorStudioFloatingButton";
import Navbar from "@/components/Navbar";

export default function Home() {
  const [creatorStudioOpen, setCreatorStudioOpen] = useState(false);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa] text-zinc-950 transition-colors duration-500 dark:bg-[#08080a] dark:text-white">
      <CreatorStudio
        open={creatorStudioOpen}
        onClose={() => setCreatorStudioOpen(false)}
      />

      {/* Ambient Background */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[550px] w-[550px] rounded-full bg-blue-300/20 blur-[140px] dark:bg-blue-700/10" />
      <div className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-cyan-300/20 blur-[140px] dark:bg-cyan-700/10" />
      <div className="pointer-events-none absolute left-1/2 top-[650px] h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-violet-300/10 blur-[160px] dark:bg-violet-700/10" />

      {/* Shared Navbar */}
      <Navbar onPublishClick={() => setCreatorStudioOpen(true)} />

      {/* Top Billboard Hero: Headline, Urgency Lock, and Action Options */}
      <section className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-2 sm:px-6 sm:pt-6 lg:px-10">

        {/* Compact Daily Midnight Lock Countdown */}
        <div className="mb-6">
          <MidnightCountdown />
        </div>

        {/* TOP SEARCH UI + LIVE SPOTLIGHT GALLERY
            Shows 'Your next move', Search bar, Category filters, and the actual Gallery posts & images right from the start */}
        <div className="mt-2">
          <SocialInput onPublishClick={() => setCreatorStudioOpen(true)} />
=======
import Link from "next/link";
import { useEffect, useState } from "react";
import CountryLeaderboard from "@/components/CountryLeaderboard";
import CountryVoteModal from "@/components/CountryVoteModal";
import CountryTicker from "@/components/CountryTicker";
import Image from "next/image";

import { MapPin, CreditCard, TrendingUp, ShieldCheck } from "lucide-react";

const steps = [
  {
    step: "01",
    title: "Choose a Country",
    description: "Select the country you want to support from the country list.",
    icon: MapPin,
  },
  {
    step: "02",
    title: "Cast Your Vote",
    description: "Pay $1.00 securely to add one vote to your chosen country.",
    icon: CreditCard,
  },
  {
    step: "03",
    title: "See the Ranking",
    description: "Your vote updates the leaderboard. Watch your country climb!",
    icon: TrendingUp,
  },
];


export default function Home() {
  const [darkMode, setDarkMode] = useState(false);
  const [voteModalOpen, setVoteModalOpen] = useState(false);
  const [selectedCountryCode, setSelectedCountryCode] = useState<string | null>(null);
  const [totalVotes, setTotalVotes] = useState<number | null>(null);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/countries", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (typeof data.totalVotes === "number") {
            setTotalVotes(data.totalVotes);
          }
        }
      } catch {
        // ignore
      }
    }
    void fetchStats();
  }, []);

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

      {/* Live Ranking Ticker */}
      <CountryTicker onOpenVoteModal={() => handleOpenVote()} />

      {/* Navbar */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between border-b border-zinc-200/60 px-6 py-5 dark:border-white/[0.07] lg:px-10">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 text-xl font-black tracking-[-0.05em]">
        
          <Image src="/images/ratemycountry.png" alt="RateMyCountry.lol Logo" width={40} height={40} className="hidden sm:block rounded-2xl" />
          <span className="font-semibold">
            RateMyCountry<span className="text-[#b82a50]">.lol</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-8 text-sm font-semibold text-zinc-500 dark:text-zinc-400 md:flex">
          <Link href="#leaderboard" className="transition hover:text-[#b82a50]">
            Leaderboard
          </Link>
          <Link href="#how-it-works" className="transition hover:text-[#b82a50]">
            How It Works
          </Link>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {/* <button
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle colour theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white/60 text-lg transition hover:scale-105 dark:border-white/10 dark:bg-white/5"
          >
            {darkMode ? "☀" : "☾"}
          </button> */}

          <button
            type="button"
            onClick={() => handleOpenVote()}
            className="rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-black text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#b82a50] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 sm:text-sm"
          >
            Vote for Country ↗
          </button>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
        </div>
      </section>

<<<<<<< HEAD
      {/* Today's Top 10 Swiper Showcase */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10">
        <RankingShowcase />
      </section>

      {/* Category Monopoly Showcase */}
      <CategoryMonopolyShowcase />

      {/* Floating Creator Studio Button */}
      <CreatorStudioFloatingButton
        onClick={() => setCreatorStudioOpen(true)}
      />
=======
      {/* Hero Section */}
      <section className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-10 pt-10 text-center sm:px-6 sm:pt-14 lg:pb-16 lg:pt-14">
   

        {/* Headline */}
        <h1 className="text-2xl font-black leading-tight tracking-[-0.06em]">
          the world ranked by{" "}
          <span className=" text-[#b82a50] dark:text-[#b82a50]">
            its PEOPLE
          </span>
        </h1>

        {/* Subtitle */}
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-zinc-600 dark:text-zinc-400 sm:text-base">
          Cast your vote to boost your nation to the top of the global leaderboard.
          Every vote is $1.00 fixed. No signup needed.
        </p>

             {/* Top Total Votes Cast Counter Badge */}
        {totalVotes !== null && (
          <div className="mb-6 mt-2 flex-col items-center gap-2.5">
            <span className="text-[17px] font-semibold text-black dark:text-zinc-400">
              Total Votes Cast
            </span>
              <AnimatedCounter value={totalVotes} />
          </div>
        )}

        {/* CTA Buttons */}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => handleOpenVote()}
            className="rounded-full bg-zinc-950 px-7 py-3.5 text-sm font-black text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-[#b82a50] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Vote for your Country
          </button>

          <Link
            href="#leaderboard"
            className="rounded-full border border-zinc-200 bg-white/70 px-6 py-3.5 text-sm font-bold backdrop-blur-xl transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/10"
          >
            Explore Leaderboard ↓
          </Link>
        </div>

        {/* Price Pill */}
        {/* <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-2xl border border-zinc-200/80 bg-white/80 px-4 py-2 text-xs font-bold text-zinc-700 shadow-xs backdrop-blur-md dark:border-white/10 dark:bg-zinc-900/60 dark:text-zinc-200">
          <span className="text-emerald-500 font-bold">✔</span>
          <span>$1.00 per Vote</span>
          <span className="text-zinc-300 dark:text-zinc-700">•</span>
          <span className="font-normal text-zinc-500 dark:text-zinc-400">Push your country to #1</span>
        </div> */}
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
      className="relative z-10 mx-auto max-w-7xl border-t border-zinc-200/60 px-6 py-20 dark:border-white/10 lg:px-10"
    >
      <div className="mx-auto mb-12 max-w-xl text-center">
        <h2 className="text-3xl font-bold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
          How It Works
        </h2>
        <p className="mt-3 text-sm text-zinc-500 dark:text-zinc-400">
          Three simple steps to support your country.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {steps.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.step}
              className="rounded-2xl border border-zinc-200 bg-white p-6 transition hover:border-fuchsia-300 dark:border-white/10 dark:bg-zinc-900/50"
            >
              <div className="flex items-center justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-fuchsia-50 text-[#b82a50] dark:bg-fuchsia-500/10 dark:text-[#b82a50]">
                  <Icon size={21} strokeWidth={1.8} />
                </div>

                <span className="text-xs font-semibold tracking-wider text-zinc-400">
                  {item.step}
                </span>
              </div>

              <h3 className="mt-5 text-lg font-semibold text-zinc-900 dark:text-white">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>
<div className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
  <ShieldCheck size={15} className="shrink-0 text-emerald-500" />
  <span>
    We only collect essential details, such as your email.
    <strong className="font-medium text-zinc-700 dark:text-zinc-300">
      {" "}We never collect or store your card details.
    </strong>
  </span>
</div>
    </section>
  



      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          type="button"
          onClick={() => handleOpenVote()}
          className="flex items-center gap-2 rounded-full bg-[#b82a50] px-5 py-3.5 text-xs font-black text-white shadow-2xl transition hover:scale-105 active:scale-95 sm:text-sm"
        >
          <span>🗳️ Vote for Your Country</span>
          <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs">
            $1
          </span>
        </button>
      </div>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
    </main>
  );
}


function AnimatedCounter({ value }: { value: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (value <= 0) {
      setCount(0);
      return;
    }

    let animationFrame: number;
    const duration = 3000;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      // Ease-out animation
      const easedProgress = 1 - Math.pow(1 - progress, 4);

      setCount(Math.floor(easedProgress * value));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        setCount(value);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [value]);

  return (

    <>
  <p className="text-2xl font-black text-[#b82a50] dark:text-[#b82a50] tracking-tight">{count.toLocaleString("en-US")}</p>
  </>
  )
}