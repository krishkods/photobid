"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import SocialInput from "@/components/SocialInput";
import VisitorCount from "@/components/VisitorCount";
import Image from "next/image";
import RankingShowcase from "@/components/RankingShowcase";
import AccountNav from "@/components/AccountNav";
import ProductTutorial from "@/components/ProductTutorial";
import DethroneTicker from "@/components/DethroneTicker";
import MidnightCountdown from "@/components/MidnightCountdown";
import AttentionCalculator from "@/components/AttentionCalculator";
import CategoryMonopolyShowcase from "@/components/CategoryMonopolyShowcase";
import CreatorStudio from "@/components/CreatorStudio";
import CreatorStudioFloatingButton from "@/components/CreatorStudioFloatingButton";

export default function Home() {
  const [darkMode, setDarkMode] = useState(false);

  const [creatorStudioOpen, setCreatorStudioOpen] = useState(false);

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

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa] text-zinc-950 transition-colors duration-500 dark:bg-[#08080a] dark:text-white">


       <CreatorStudio
  open={creatorStudioOpen}
  onClose={() => setCreatorStudioOpen(false)}
/>


      {/* Ambient Background */}

      <div className="pointer-events-none absolute -left-40 -top-40 h-[550px] w-[550px] rounded-full bg-fuchsia-300/20 blur-[140px] dark:bg-fuchsia-700/10" />

      <div className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] rounded-full bg-cyan-300/20 blur-[140px] dark:bg-cyan-700/10" />

      <div className="pointer-events-none absolute left-1/2 top-[650px] h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-violet-300/10 blur-[160px] dark:bg-violet-700/10" />

      {/* Breaking Dethroned & Rivalry Live Ticker */}

      <DethroneTicker />

      {/* Navbar */}

      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between border-b border-zinc-200/60 px-6 py-5 dark:border-white/[0.07] lg:px-10">
        {/* Logo */}

        <Link href="/" className="text-2xl font-black tracking-[-0.06em]">
          <Image
            src="/photobid.png"
            alt="Logo"
            width={40}
            height={40}
            className="mr-2 inline-block"
          />
          photobid<span className="text-fuchsia-500">.space</span>
        </Link>

        {/* Desktop Links */}

        <div className="hidden items-center gap-8 text-sm font-medium text-zinc-500 dark:text-zinc-400 md:flex">
          <Link href="/" className="text-zinc-950 dark:text-white">
            Home
          </Link>

          <Link href="#gallery" className="transition hover:text-fuchsia-500">
            Gallery
          </Link>

          <Link
            href="#how-it-works"
            className="transition hover:text-fuchsia-500"
          >
            How it works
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

          <AccountNav />
        </div>
      </nav>

      {/* Hero */}

      <section className="relative z-10 mx-auto w-full max-w-[1600px] px-4 pb-2 pt-12 sm:px-6 sm:pt-16 lg:px-10 lg:pb-4 lg:pt-6">
        {/* Compact Hero Content */}

        <div className="mx-auto mb-5 max-w-xl text-center sm:mb-7 lg:mb-8">
          {/* Status */}

          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white/70 px-3 py-1.5 text-[9px] font-semibold tracking-wide text-zinc-600 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 sm:text-[10px]">
            <Image
              src="/icons8-competitive-growth-64.png"
              alt="Rocket"
              width={13}
              height={13}
              className="h-3 w-3"
            />
            THE INTERNET&apos;S BILLBOARD
          </div>

          {/* Heading */}

          <h1 className="text-3xl font-black leading-none tracking-[-0.06em] sm:text-4xl lg:text-5xl">
            Own{" "}
            <span className="bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-400 bg-clip-text text-transparent">
              the spotlight.
            </span>
          </h1>

          {/* Description */}

          <p className="mx-auto mt-3 max-w-md text-xs leading-5 text-zinc-500 dark:text-zinc-400 sm:text-sm">
            Publish your image, attach your social handle, and compete for the
            highest position.
          </p>

          {/* Buttons */}

          <div className="mt-4 flex flex-wrap justify-center gap-2">
      

            <button
              type="button"
              onClick={() => setCreatorStudioOpen(true)}
              className="rounded-full bg-zinc-950 px-4 py-2.5 text-[11px] font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-fuchsia-500 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 sm:px-5 sm:py-3 sm:text-xs"
            >
              Publish your post ↗
            </button>

            <Link
              href="#gallery"
              className="rounded-full border border-zinc-200 bg-white/70 px-4 py-2.5 text-[11px] font-bold backdrop-blur-xl transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/10 sm:px-5 sm:py-3 sm:text-xs"
            >
              Explore gallery
            </Link>
          </div>

          {/* Compact Stats */}

          <div className="mt-4 flex items-center justify-center gap-6 border-t border-zinc-200/70 pt-3 dark:border-white/10 sm:gap-8">
            <div>
              <p className="text-lg font-black tracking-tight">∞</p>
              <p className="text-[9px] text-zinc-500 sm:text-[10px]">
                Possibilities
              </p>
            </div>

            <VisitorCount />
          </div>
        </div>

        {/* Midnight Lock Countdown */}

        <MidnightCountdown />

        {/* Full-Width Ranking Showcase */}

        <div className="relative w-full">
          {/* Background Glow */}

          <div className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[75%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-fuchsia-400/10 via-violet-400/15 to-cyan-300/10 blur-[100px] sm:h-[450px]" />

          <div className="relative w-full">
            <RankingShowcase />
          </div>
        </div>
      </section>

      {/* Category Monopoly Showcase */}

      <CategoryMonopolyShowcase />

      {/* Divider */}

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-10">
        <div className="h-px bg-gradient-to-r from-transparent via-zinc-200 to-transparent dark:via-white/10" />
      </div>

      {/* Create / Search Section */}

      <section
        id="create"
        className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6 lg:px-10"
      >
        <div className="mx-auto mb-10 w-full max-w-xl text-center sm:mx-0 sm:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-fuchsia-500">
            Your next move
          </p>

          <h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            Put yourself out there.
          </h2>

          <p className="mt-4 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
            Search the gallery or publish something of your own. Your next post
            could be the one everyone sees.
          </p>
        </div>

        {/* SocialInput centered on mobile, unchanged on desktop */}

        <div className="mx-auto w-full">
          <SocialInput />
        </div>
      </section>

      {/* How It Works */}

      <section
        id="how-it-works"
        className="relative z-10 mx-auto max-w-7xl px-6 pb-28 pt-16 lg:px-10"
      >
        <div className="mb-12 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-500">
            Simple by design
          </p>

          <ProductTutorial />

          <h2 className="mt-3 text-4xl font-black tracking-[-0.06em] text-zinc-950 sm:text-5xl">
            From upload to
            <span className="block bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
              getting noticed.
            </span>
          </h2>

          <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-500">
            Create your post, compete for attention, and let the community
            decide what deserves the spotlight.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Create",
              description:
                "Upload an image, add your handle, and write a caption that represents you.",
              accent: "from-fuchsia-500 to-rose-400",
              glow: "bg-fuchsia-400/20",
              illustration: (
                <svg
                  viewBox="0 0 320 220"
                  className="h-full w-full"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="48"
                    y="28"
                    width="224"
                    height="164"
                    rx="22"
                    fill="white"
                    stroke="#E4E4E7"
                    strokeWidth="1.5"
                  />

                  <rect
                    x="64"
                    y="44"
                    width="192"
                    height="112"
                    rx="14"
                    fill="url(#createGradient)"
                  />

                  <circle cx="103" cy="76" r="13" fill="#FDE68A" />

                  <path
                    d="M65 139L111 98L145 125L181 88L255 156H65V139Z"
                    fill="white"
                    fillOpacity="0.8"
                  />

                  <rect
                    x="64"
                    y="168"
                    width="92"
                    height="6"
                    rx="3"
                    fill="#D4D4D8"
                  />

                  <rect
                    x="64"
                    y="180"
                    width="58"
                    height="5"
                    rx="2.5"
                    fill="#E4E4E7"
                  />

                  <circle cx="238" cy="174" r="18" fill="#18181B" />

                  <path
                    d="M238 166V182M230 174H246"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />

                  <defs>
                    <linearGradient
                      id="createGradient"
                      x1="64"
                      y1="44"
                      x2="256"
                      y2="156"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#F9A8D4" />
                      <stop offset="0.5" stopColor="#C4B5FD" />
                      <stop offset="1" stopColor="#67E8F9" />
                    </linearGradient>
                  </defs>
                </svg>
              ),
            },

            {
              number: "02",
              title: "Compete",
              description:
                "Place bids, move up the rankings, and compete for a better position in the gallery.",
              accent: "from-violet-500 to-indigo-400",
              glow: "bg-violet-400/20",
              illustration: (
                <svg
                  viewBox="0 0 320 220"
                  className="h-full w-full"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="44"
                    y="42"
                    width="232"
                    height="136"
                    rx="22"
                    fill="white"
                    stroke="#E4E4E7"
                    strokeWidth="1.5"
                  />

                  <rect
                    x="62"
                    y="60"
                    width="196"
                    height="30"
                    rx="10"
                    fill="#F4F4F5"
                  />

                  <circle cx="78" cy="75" r="5" fill="#A78BFA" />
                  <rect
                    x="91"
                    y="71"
                    width="66"
                    height="7"
                    rx="3.5"
                    fill="#D4D4D8"
                  />
                  <rect
                    x="214"
                    y="70"
                    width="28"
                    height="9"
                    rx="4.5"
                    fill="#18181B"
                  />

                  <rect
                    x="62"
                    y="98"
                    width="196"
                    height="30"
                    rx="10"
                    fill="#FAF5FF"
                    stroke="#E9D5FF"
                  />

                  <circle cx="78" cy="113" r="5" fill="#8B5CF6" />
                  <rect
                    x="91"
                    y="109"
                    width="78"
                    height="7"
                    rx="3.5"
                    fill="#C4B5FD"
                  />
                  <rect
                    x="214"
                    y="108"
                    width="28"
                    height="9"
                    rx="4.5"
                    fill="#7C3AED"
                  />

                  <rect
                    x="62"
                    y="136"
                    width="196"
                    height="24"
                    rx="10"
                    fill="#F4F4F5"
                  />

                  <circle cx="78" cy="148" r="5" fill="#D4D4D8" />
                  <rect
                    x="91"
                    y="144"
                    width="58"
                    height="7"
                    rx="3.5"
                    fill="#D4D4D8"
                  />
                  <rect
                    x="214"
                    y="143"
                    width="28"
                    height="9"
                    rx="4.5"
                    fill="#A1A1AA"
                  />

                  <path
                    d="M235 35L244 44L263 25"
                    stroke="#8B5CF6"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ),
            },

            {
              number: "03",
              title: "Get seen",
              description:
                "Climb higher in the gallery and give your profile the visibility it deserves.",
              accent: "from-cyan-500 to-emerald-400",
              glow: "bg-cyan-400/20",
              illustration: (
                <svg
                  viewBox="0 0 320 220"
                  className="h-full w-full"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M160 30L181 72L228 79L194 112L202 159L160 137L118 159L126 112L92 79L139 72L160 30Z"
                    fill="#FEF3C7"
                    stroke="#F59E0B"
                    strokeWidth="1.5"
                  />

                  <circle cx="160" cy="95" r="36" fill="white" />

                  <path
                    d="M160 72L167 87L184 89L172 101L175 118L160 110L145 118L148 101L136 89L153 87L160 72Z"
                    fill="#F59E0B"
                  />

                  <rect
                    x="52"
                    y="154"
                    width="216"
                    height="42"
                    rx="14"
                    fill="white"
                    stroke="#E4E4E7"
                    strokeWidth="1.5"
                  />

                  <circle cx="76" cy="175" r="10" fill="#A7F3D0" />

                  <path
                    d="M71 175L75 179L82 171"
                    stroke="#059669"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <rect
                    x="94"
                    y="170"
                    width="78"
                    height="6"
                    rx="3"
                    fill="#D4D4D8"
                  />

                  <rect
                    x="206"
                    y="170"
                    width="40"
                    height="10"
                    rx="5"
                    fill="#D1FAE5"
                  />

                  <rect
                    x="216"
                    y="173"
                    width="20"
                    height="4"
                    rx="2"
                    fill="#059669"
                  />

                  <path
                    d="M57 54L64 61M263 54L256 61M52 112H62M268 112H258"
                    stroke="#67E8F9"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              ),
            },

            {
              number: "04",
              title: "Share",
              description:
                "Capture your favorite post and share it on social media to show your friends what you discovered.",
              accent: "from-orange-500 to-pink-400",
              glow: "bg-orange-400/20",
              illustration: (
                <svg
                  viewBox="0 0 320 220"
                  className="h-full w-full"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="48"
                    y="24"
                    width="224"
                    height="172"
                    rx="22"
                    fill="white"
                    stroke="#E4E4E7"
                    strokeWidth="1.5"
                  />

                  <rect
                    x="64"
                    y="40"
                    width="192"
                    height="24"
                    rx="8"
                    fill="#F4F4F5"
                  />

                  <circle cx="76" cy="52" r="3" fill="#FCA5A5" />
                  <circle cx="86" cy="52" r="3" fill="#FCD34D" />
                  <circle cx="96" cy="52" r="3" fill="#86EFAC" />

                  <rect
                    x="130"
                    y="48"
                    width="96"
                    height="8"
                    rx="4"
                    fill="#D4D4D8"
                  />

                  <rect
                    x="64"
                    y="74"
                    width="192"
                    height="78"
                    rx="12"
                    fill="url(#shareGradient)"
                  />

                  <circle cx="105" cy="96" r="12" fill="#FDE68A" />

                  <path
                    d="M65 137L105 108L137 128L170 101L255 152H65V137Z"
                    fill="white"
                    fillOpacity="0.85"
                  />

                  <rect
                    x="64"
                    y="164"
                    width="92"
                    height="6"
                    rx="3"
                    fill="#D4D4D8"
                  />

                  <rect
                    x="64"
                    y="176"
                    width="58"
                    height="5"
                    rx="2.5"
                    fill="#E4E4E7"
                  />

                  <path
                    d="M36 62V43C36 37 40 33 46 33H65"
                    stroke="#F97316"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  <path
                    d="M284 158V177C284 183 280 187 274 187H255"
                    stroke="#F97316"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />

                  <circle cx="242" cy="174" r="18" fill="#18181B" />

                  <rect
                    x="232"
                    y="168"
                    width="20"
                    height="13"
                    rx="4"
                    stroke="white"
                    strokeWidth="1.8"
                  />

                  <circle
                    cx="242"
                    cy="174.5"
                    r="4"
                    stroke="white"
                    strokeWidth="1.8"
                  />

                  <path
                    d="M237 168L239 165H245L247 168"
                    stroke="white"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />

                  <path
                    d="M252 28L270 10M270 10H257M270 10V23"
                    stroke="#F97316"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <circle cx="275" cy="72" r="13" fill="#FCE7F3" />
                  <circle cx="286" cy="103" r="13" fill="#DBEAFE" />
                  <circle cx="275" cy="134" r="13" fill="#EDE9FE" />

                  <path
                    d="M275 72L286 103L275 134"
                    stroke="#A1A1AA"
                    strokeWidth="1.5"
                    strokeDasharray="3 4"
                  />

                  <path
                    d="M270 72L276 68L281 72L276 76L270 72Z"
                    stroke="#DB2777"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />

                  <path
                    d="M281 103L291 103M286 98L291 103L286 108"
                    stroke="#2563EB"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  <path
                    d="M269 134L275 128L281 134L275 140L269 134Z"
                    stroke="#7C3AED"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />

                  <defs>
                    <linearGradient
                      id="shareGradient"
                      x1="64"
                      y1="74"
                      x2="256"
                      y2="152"
                      gradientUnits="userSpaceOnUse"
                    >
                      <stop stopColor="#FDBA74" />
                      <stop offset="0.5" stopColor="#F9A8D4" />
                      <stop offset="1" stopColor="#C4B5FD" />
                    </linearGradient>
                  </defs>
                </svg>
              ),
            },
          ].map((item) => (
            <div
              key={item.number}
              className="group relative overflow-hidden rounded-[2rem] border border-zinc-200/80 bg-white/80 p-6 shadow-[0_18px_60px_rgba(24,24,27,0.04)] backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:border-zinc-300 hover:shadow-2xl hover:shadow-zinc-900/10 sm:p-7"
            >
              {/* Background glow */}

              <div
                className={`pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full ${item.glow} opacity-60 blur-3xl transition duration-500 group-hover:scale-150`}
              />

              {/* Top row */}

              <div className="relative z-10 flex items-center justify-between">
                <span
                  className={`bg-gradient-to-r ${item.accent} bg-clip-text text-sm font-black text-transparent`}
                >
                  {item.number}
                </span>

                <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-400">
                  Step {item.number}
                </span>
              </div>

              {/* SVG illustration */}

              <div className="relative z-10 mx-auto mt-5 h-52 w-full max-w-[320px] transition duration-500 group-hover:scale-[1.03]">
                {item.illustration}
              </div>

              {/* Text */}

              <div className="relative z-10 mt-4">
                <h3 className="text-2xl font-black tracking-[-0.04em] text-zinc-950">
                  {item.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-zinc-500">
                  {item.description}
                </p>
              </div>

              {/* Bottom accent */}

              <div
                className={`mt-7 h-1 w-12 rounded-full bg-gradient-to-r ${item.accent} transition-all duration-500 group-hover:w-full`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Missed Traffic & Attention Calculator */}

      <AttentionCalculator />
  

<CreatorStudioFloatingButton
  onClick={() => setCreatorStudioOpen(true)}
/>
    </main>
  );
}
