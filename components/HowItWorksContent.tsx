"use client";

import Link from "next/link";
import ProductTutorial from "@/components/ProductTutorial";

export default function HowItWorksContent({
  onPublishClick,
}: {
  onPublishClick?: () => void;
}) {
  const steps = [
    {
      number: "01",
      title: "Create",
      description:
        "Upload an image, add your handle, and write a caption that represents you.",
      accent: "from-blue-500 to-rose-400",
      glow: "bg-blue-400/20",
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
  ];

  return (
    <section
      id="how-it-works"
      className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-12 lg:px-10"
    >
      
      <div className="mb-12 max-w-2xl">

           {/* Main Headline */}
          <h1 className="text-3xl font-black leading-none tracking-[-0.06em] sm:text-4xl lg:text-5xl">
            Own{" "}
            <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400 bg-clip-text text-transparent">
              the spotlight.
            </span>
          </h1>

          {/* Description */}
          <p className="mx-auto mt-3 max-w-md text-xs leading-5 text-zinc-500 dark:text-zinc-400 sm:text-sm">
            Publish your image, attach your social handle, and compete for the
            highest position on the permanent digital billboard.
          </p>

        <ProductTutorial />

        <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-zinc-950 sm:text-5xl dark:text-white">
          From upload to{" "}
          <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
            getting noticed.
          </span>
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-7 text-zinc-500 dark:text-zinc-400">
          Create your post, compete for attention, and let the community decide
          what deserves the spotlight.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          {onPublishClick && (
            <button
              type="button"
              onClick={onPublishClick}
              className="rounded-full bg-zinc-950 px-5 py-3 text-xs font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-500 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Publish your post ↗
            </button>
          )}

          <Link
            href="/gallery"
            className="rounded-full border border-zinc-200 bg-white/70 px-5 py-3 text-xs font-bold backdrop-blur-xl transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/10"
          >
            Explore gallery
          </Link>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((item) => (
          <div
            key={item.number}
            className="group relative overflow-hidden rounded-[2rem] border border-zinc-200/80 bg-white/80 p-6 shadow-[0_18px_60px_rgba(24,24,27,0.04)] backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:border-zinc-300 hover:shadow-2xl hover:shadow-zinc-900/10 dark:border-white/[0.08] dark:bg-white/[0.035] sm:p-7"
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

              <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-400 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400">
                Step {item.number}
              </span>
            </div>

            {/* SVG illustration */}
            <div className="relative z-10 mx-auto mt-5 h-48 w-full max-w-[320px] transition duration-500 group-hover:scale-[1.03]">
              {item.illustration}
            </div>

            {/* Text */}
            <div className="relative z-10 mt-4">
              <h3 className="text-xl font-black tracking-[-0.04em] text-zinc-950 dark:text-white">
                {item.title}
              </h3>

              <p className="mt-2 text-xs leading-6 text-zinc-500 dark:text-zinc-400">
                {item.description}
              </p>
            </div>

            {/* Bottom accent */}
            <div
              className={`mt-6 h-1 w-12 rounded-full bg-gradient-to-r ${item.accent} transition-all duration-500 group-hover:w-full`}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
