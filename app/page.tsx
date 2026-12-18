"use client";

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
        </div>
      </section>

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
    </main>
  );
}
