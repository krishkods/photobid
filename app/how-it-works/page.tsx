"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import HowItWorksContent from "@/components/HowItWorksContent";
import AttentionCalculator from "@/components/AttentionCalculator";
import CreatorStudio from "@/components/CreatorStudio";
import CreatorStudioFloatingButton from "@/components/CreatorStudioFloatingButton";

export default function HowItWorksPage() {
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

      {/* Unified Navbar */}
      <Navbar onPublishClick={() => setCreatorStudioOpen(true)} />

      {/* Main How It Works Content */}
      <HowItWorksContent onPublishClick={() => setCreatorStudioOpen(true)} />

      {/* Missed Traffic & Attention Calculator */}
      <AttentionCalculator />

      <CreatorStudioFloatingButton
        onClick={() => setCreatorStudioOpen(true)}
      />
    </main>
  );
}
