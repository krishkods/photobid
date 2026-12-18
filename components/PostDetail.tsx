"use client";



import Link from "next/link";

import Image from "next/image";

import { useEffect, useMemo, useRef, useState } from "react";

import { toPng } from "html-to-image";



import PostOwnerActions from "@/components/PostOwnerActions";

import AgeGatedImage from "@/components/AgeGatedImage";

import SharePostButton from "@/components/SharePostButton";
import ReportPostButton from "@/components/ReportPostButton";

import BoostBidButton from "@/components/BoostBidButton";

import FlexCardModal from "@/components/FlexCardModal";

import BiddingWarFlare from "@/components/BiddingWarFlare";

import { trackProfileVisit } from "@/lib/track-profile-visit";



type Post = {

  id: string;

  handle: string;

  socialUrl: string;

  profileClickCount: number;

  caption: string;

  imageUrl: string | null;

  contentRating: "general" | "nsfw";

  bid: number;

  isOwner: boolean;

};



type CaptureSettings = {

  includeBid: boolean;

  includeProfileVisits: boolean;

  includeCreator: boolean;

  includeCaption: boolean;

  includeBranding: boolean;

  includeProfileLink: boolean;

};



const DEFAULT_SETTINGS: CaptureSettings = {

  includeBid: true,

  includeProfileVisits: false,

  includeCreator: true,

  includeCaption: true,

  includeBranding: true,

  includeProfileLink: true,

};



const money = new Intl.NumberFormat("en-US", {

  style: "currency",

  currency: "USD",

});



function sanitizeFilename(value: string) {

  return (

    value

      .replace(/^@/, "")

      .replace(/[^a-z0-9-_]/gi, "-")

      .replace(/-+/g, "-")

      .replace(/^-|-$/g, "")

      .toLowerCase() || "creator"

  );

}



/* -------------------------------------------------------------------------- */

/* Artistic SVG stickers                                                      */

/* -------------------------------------------------------------------------- */



function StarSticker({

  className = "",

  color = "#facc15",

}: {

  className?: string;

  color?: string;

}) {

  return (

    <svg

      viewBox="0 0 100 100"

      className={className}

      aria-hidden="true"

    >

      <path

        d="M50 4 61 35 94 38 69 59 77 92 50 74 23 92 31 59 6 38 39 35Z"

        fill={color}

        stroke="#18181b"

        strokeWidth="5"

        strokeLinejoin="round"

      />



      <path

        d="M50 17 54 39 77 42"

        fill="none"

        stroke="#fff"

        strokeWidth="3"

        strokeLinecap="round"

        opacity=".7"

      />

    </svg>

  );

}



function HeartSticker({

  className = "",

  color = "#f472b6",

}: {

  className?: string;

  color?: string;

}) {

  return (

    <svg

      viewBox="0 0 100 100"

      className={className}

      aria-hidden="true"

    >

      <path

        d="M50 88S8 62 8 31C8 8 37 3 50 26 63 3 92 8 92 31c0 31-42 57-42 57Z"

        fill={color}

        stroke="#18181b"

        strokeWidth="5"

        strokeLinejoin="round"

      />



      <path

        d="M25 28c3-8 13-11 20-4"

        fill="none"

        stroke="#fff"

        strokeWidth="4"

        strokeLinecap="round"

        opacity=".75"

      />

    </svg>

  );

}



function CrownSticker({

  className = "",

}: {

  className?: string;

}) {

  return (

    <svg

      viewBox="0 0 140 120"

      className={className}

      aria-hidden="true"

    >

      <path

        d="m12 28 29 24 29-42 29 42 29-24-13 70H25Z"

        fill="#facc15"

        stroke="#18181b"

        strokeWidth="6"

        strokeLinejoin="round"

      />



      <path

        d="M25 82h78l-4 16H29Z"

        fill="#fde68a"

        stroke="#18181b"

        strokeWidth="5"

      />



      <circle cx="41" cy="49" r="6" fill="#fff" />

      <circle cx="70" cy="29" r="6" fill="#fff" />

      <circle cx="99" cy="49" r="6" fill="#fff" />

    </svg>

  );

}



function SmileSticker({

  className = "",

}: {

  className?: string;

}) {

  return (

    <svg

      viewBox="0 0 120 120"

      className={className}

      aria-hidden="true"

    >

      <circle

        cx="60"

        cy="60"

        r="49"

        fill="#fde047"

        stroke="#18181b"

        strokeWidth="5"

      />



      <circle cx="43" cy="48" r="5" fill="#18181b" />

      <circle cx="77" cy="48" r="5" fill="#18181b" />



      <path

        d="M35 67c12 20 38 20 50 0"

        fill="none"

        stroke="#18181b"

        strokeWidth="5"

        strokeLinecap="round"

      />



      <path

        d="M25 25 32 31M88 25l7-6"

        stroke="#fff"

        strokeWidth="4"

        strokeLinecap="round"

      />

    </svg>

  );

}



function ScribbleArrow({

  className = "",

}: {

  className?: string;

}) {

  return (

    <svg

      viewBox="0 0 260 100"

      className={className}

      fill="none"

      aria-hidden="true"

    >

      <path

        d="M8 58c58-35 111-37 175-15 25 9 39 9 57-3"

        stroke="#18181b"

        strokeWidth="5"

        strokeLinecap="round"

      />



      <path

        d="m216 25 27 15-28 13"

        stroke="#18181b"

        strokeWidth="5"

        strokeLinecap="round"

        strokeLinejoin="round"

      />



      <path

        d="M40 78c35-19 67-22 100-13"

        stroke="#7c3aed"

        strokeWidth="3"

        strokeLinecap="round"

      />

    </svg>

  );

}



function DoodleSparkle({

  className = "",

}: {

  className?: string;

}) {

  return (

    <svg

      viewBox="0 0 100 100"

      className={className}

      fill="none"

      aria-hidden="true"

    >

      <path

        d="M50 4 58 39 96 50 58 61 50 96 42 61 4 50 42 39Z"

        stroke="#18181b"

        strokeWidth="5"

        strokeLinejoin="round"

      />



      <path

        d="M50 20v60M20 50h60"

        stroke="#18181b"

        strokeWidth="2"

        strokeDasharray="4 6"

      />

    </svg>

  );

}



function StickerText({

  children,

  className = "",

  rotate = "-rotate-6",

}: {

  children: React.ReactNode;

  className?: string;

  rotate?: string;

}) {

  return (

    <div

      className={`relative inline-flex max-w-[190px] rotate-[-6deg] items-center justify-center bg-[#f9a8d4] px-5 py-4 text-center text-xl font-black leading-[0.95] tracking-[-0.05em] text-zinc-950 shadow-[4px_5px_0_#18181b] ${rotate} ${className}`}

      style={{

        clipPath:

          "polygon(3% 12%, 13% 4%, 25% 10%, 39% 3%, 52% 9%, 67% 2%, 80% 10%, 97% 5%, 94% 25%, 100% 42%, 94% 58%, 98% 77%, 84% 87%, 68% 91%, 51% 98%, 35% 91%, 17% 98%, 7% 82%, 2% 63%, 7% 44%",

      }}

    >

      {children}

    </div>

  );

}



/* -------------------------------------------------------------------------- */

/* Settings                                                                    */

/* -------------------------------------------------------------------------- */



function SettingToggle({

  label,

  description,

  checked,

  onChange,

}: {

  label: string;

  description: string;

  checked: boolean;

  onChange: (value: boolean) => void;

}) {

  return (

    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-white/80 px-4 py-3 transition hover:border-blue-300 hover:shadow-sm">

      <span className="min-w-0">

        <span className="block text-sm font-black text-zinc-900">

          {label}

        </span>



        <span className="mt-1 block text-[11px] leading-relaxed text-zinc-400">

          {description}

        </span>

      </span>



      <span className="relative shrink-0">

        <input

          type="checkbox"

          checked={checked}

          onChange={(event) => onChange(event.target.checked)}

          className="peer sr-only"

        />



        <span className="flex h-7 w-12 items-center rounded-full bg-zinc-200 p-1 transition peer-checked:bg-blue-500 peer-focus-visible:ring-4 peer-focus-visible:ring-blue-200">

          <span className="h-5 w-5 rounded-full bg-white shadow-sm transition peer-checked:translate-x-5" />

        </span>

      </span>

    </label>

  );

}



/* -------------------------------------------------------------------------- */

/* Main component                                                              */

/* -------------------------------------------------------------------------- */



export default function PostDetail({ id }: { id: string }) {

  const [post, setPost] = useState<Post | null>(null);

  const [message, setMessage] = useState("");

  const [sharing, setSharing] = useState(false);

  const [shareMessage, setShareMessage] = useState("");

  const [showCustomizer, setShowCustomizer] = useState(true);

  const [showFlexModal, setShowFlexModal] = useState(false);

  // Controlled state for the Manage Post panel.
  // Only one owner-action panel can be open at a time.
  const [openPostActionId, setOpenPostActionId] =
    useState<string | null>(null);



  const [settings, setSettings] =

    useState<CaptureSettings>(DEFAULT_SETTINGS);



  const captureRef = useRef<HTMLDivElement>(null);



  async function load() {

    try {

      setMessage("");



      const response = await fetch(`/api/posts/${id}`, {

        cache: "no-store",

      });



      const data = await response.json();



      if (!response.ok) {

        throw new Error(data.error || "Could not load post.");

      }



      setPost(data.post);

    } catch (error) {

      setMessage(

        error instanceof Error ? error.message : "Could not load post.",

      );

    }

  }



  useEffect(() => {

    void load();

  }, [id]);



  const includedCount = useMemo(

    () => Object.values(settings).filter(Boolean).length,

    [settings],

  );



  function updateSetting(

    key: keyof CaptureSettings,

    value: boolean,

  ) {

    setSettings((current) => ({

      ...current,

      [key]: value,

    }));

  }



  function resetSettings() {

    setSettings(DEFAULT_SETTINGS);

  }



  function trackProfileClick() {

    if (!post) return;



    const isNew = trackProfileVisit(post.id);

    if (isNew) {

      setPost((current) =>

        current

          ? {

              ...current,

              profileClickCount: current.profileClickCount + 1,

            }

          : current,

      );

    }

  }



  async function captureAndShare() {

    if (!captureRef.current || !post || sharing) return;



    setSharing(true);

    setShareMessage("");



    try {

      if (document.fonts?.ready) {

        await document.fonts.ready;

      }



      await new Promise((resolve) => requestAnimationFrame(resolve));



      const dataUrl = await toPng(captureRef.current, {

        pixelRatio: 3,

        cacheBust: true,

        backgroundColor: "#fffaf4",

        quality: 1,

      });



      const response = await fetch(dataUrl);

      const blob = await response.blob();



      const filename = `photobid-${sanitizeFilename(post.handle)}.png`;



      const file = new File([blob], filename, {

        type: "image/png",

      });



      if (

        typeof navigator.share === "function" &&

        typeof navigator.canShare === "function" &&

        navigator.canShare({ files: [file] })

      ) {

        await navigator.share({

          title: `Post by @${post.handle}`,

          text:

            post.caption ||

            `Discover @${post.handle} on photobid.space`,

          files: [file],

        });



        setShareMessage("Your artwork is ready to share ✨");

      } else {

        const link = document.createElement("a");

        link.download = filename;

        link.href = dataUrl;

        link.click();



        setShareMessage("Your artwork has been downloaded ✨");

      }

    } catch (error) {

      if (error instanceof Error && error.name === "AbortError") {

        return;

      }



      console.error("Capture failed:", error);

      setShareMessage("Could not create the artwork. Please try again.");

    } finally {

      setSharing(false);

    }

  }



  return (

    <main className="min-h-screen overflow-hidden bg-[#f8f3ed] text-zinc-950 dark:bg-[#09090b] dark:text-white">

      {/* Paper texture */}

      <div

        className="pointer-events-none fixed inset-0 opacity-[0.06]"

        style={{

          backgroundImage:

            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http\://www\.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",

        }}

      />



      {/* Ambient blobs */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">

        <div className="absolute -left-48 -top-48 h-[600px] w-[600px] rounded-full bg-pink-300/20 blur-[130px]" />

        <div className="absolute -bottom-48 -right-48 h-[600px] w-[600px] rounded-full bg-indigo-300/20 blur-[130px]" />

      </div>



      <div className="relative mx-auto max-w-7xl px-4 py-6 sm:px-8 sm:py-10">

        {/* Navigation */}

        <nav className="mb-8 flex items-center justify-between sm:mb-12">

          <Link

            href="/"

            className="text-3xl font-black tracking-[-0.09em] sm:text-4xl"

          >

            photobid

            <span className="text-pink-500">.space</span>

          </Link>



          <Link

            href="/gallery"

            className="flex items-center gap-2 rounded-full border-2 border-zinc-950 bg-white px-4 py-2 text-sm font-black shadow-[3px_3px_0_#18181b] transition hover:-translate-y-0.5 hover:bg-yellow-200"

          >

            ← Gallery

          </Link>

        </nav>



        {message ? (

          <div className="mx-auto max-w-lg rounded-[2rem] border-2 border-zinc-950 bg-white p-10 text-center shadow-[7px_8px_0_#18181b]">

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-pink-200 text-2xl">

              ✦

            </div>



            <h1 className="text-2xl font-black">Post unavailable</h1>



            <p className="mt-2 text-sm text-zinc-500">{message}</p>



            <button

              onClick={() => void load()}

              className="mt-6 rounded-full border-2 border-zinc-950 bg-yellow-300 px-6 py-3 text-sm font-black shadow-[3px_3px_0_#18181b] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"

            >

              Try again

            </button>

          </div>

        ) : !post ? (

          <div className="mx-auto max-w-6xl animate-pulse">

            <div className="h-[650px] rounded-[2rem] bg-zinc-200" />

          </div>

        ) : (

          <>

            {/* Page intro */}

            <div className="relative mx-auto mb-8 max-w-4xl text-center sm:mb-12">

              <div className="absolute -left-3 -top-8 hidden sm:block">

                <StarSticker className="h-12 w-12 rotate-[-18deg]" />

              </div>



              <div className="absolute -right-2 bottom-0 hidden sm:block">

                <HeartSticker className="h-12 w-12 rotate-[15deg]" />

              </div>



              <p className="mb-4 text-xs font-black uppercase tracking-[0.3em] text-pink-500">

                A little piece of the internet

              </p>



              <h1 className="text-5xl font-black leading-[0.88] tracking-[-0.09em] sm:text-7xl">

                Make it

                <br />

                <span className="relative inline-block text-indigo-600">

                  memorable.

                  <svg

                    viewBox="0 0 300 25"

                    className="absolute -bottom-4 left-0 w-full"

                    fill="none"

                  >

                    <path

                      d="M5 13c70-10 190-14 290-2"

                      stroke="#f472b6"

                      strokeWidth="8"

                      strokeLinecap="round"

                    />

                  </svg>

                </span>

              </h1>



              <p className="mx-auto mt-7 max-w-md text-sm font-medium leading-relaxed text-zinc-500">

                Turn your favorite moment into a playful, collectible

                piece of visual art.

              </p>

            </div>



            {/* Capture artwork */}

            <div

              ref={captureRef}

              className="relative mx-auto w-full max-w-6xl overflow-hidden border-[3px] border-zinc-950 bg-[#fffaf4] shadow-[10px_12px_0_#18181b] sm:rounded-[2rem]"

            >

              {/* Decorative top stickers */}

              <CrownSticker className="absolute -right-3 top-4 z-30 h-24 w-28 rotate-[14deg] sm:right-8 sm:top-7 sm:h-32 sm:w-36" />



              <SmileSticker className="absolute -left-5 top-20 z-30 hidden h-20 w-20 rotate-[-12deg] sm:block" />



              <StarSticker

                className="absolute right-[35%] top-4 z-30 h-9 w-9 rotate-[-15deg] sm:h-12 sm:w-12"

                color="#a5b4fc"

              />



              {/* Header */}

              <header className="relative z-10 flex items-center justify-between gap-4 px-5 py-6 sm:px-10 sm:py-8">

                {settings.includeBranding ? (

                  <div className="flex items-center gap-3">

                    <Image

                      src="/photobid.png"

                      alt="photobid.space logo"

                      width={52}

                      height={52}

                      className="h-10 w-10 object-contain sm:h-12 sm:w-12"

                    />



                    <div>

                      <p className="text-xl font-black tracking-[-0.08em] sm:text-2xl">

                        photobid

                        <span className="text-pink-500">.space</span>

                      </p>



                      <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-500 sm:text-[10px]">

                        Real creators. Real support.

                      </p>

                    </div>

                  </div>

                ) : (

                  <div />

                )}



                {settings.includeBranding && (

                  <div className="hidden -rotate-3 border-2 border-zinc-950 bg-yellow-300 px-4 py-2 text-center text-[10px] font-black uppercase leading-tight shadow-[3px_3px_0_#18181b] sm:block">

                    Made with

                    <br />

                    good energy

                  </div>

                )}

              </header>



              {/* Main collage */}

              <div className="relative z-10 grid gap-0 lg:grid-cols-[1.08fr_0.92fr]">

                {/* Left visual area */}

                <div className="relative bg-[#c7c9f2] px-4 pb-8 pt-5 sm:px-8 sm:pb-10 sm:pt-8">

                  {/* Painted background strips */}

                  <div className="absolute left-0 top-8 h-28 w-64 -rotate-6 bg-pink-300/90" />

                  <div className="absolute bottom-28 right-0 h-32 w-72 rotate-[-5deg] bg-indigo-300/60" />



                  <div className="relative z-10 flex items-start justify-between gap-3">

                    <StickerText className="max-w-[175px] bg-pink-300 text-lg sm:text-xl">

                      Good Content

                      <br />

                      Brighter People

                    </StickerText>



                    <div className="pt-2 text-right text-sm font-black italic leading-tight sm:text-lg">

                      More creators.

                      <br />

                      More kindness.

                      <br />

                      <span className="text-pink-600">More joy.</span>

                    </div>

                  </div>



                  {/* Polaroid image */}

                  <div className="relative z-10 mx-auto mt-7 max-w-[620px] rotate-[-2deg] bg-white p-3 pb-5 shadow-[7px_8px_0_rgba(24,24,27,0.2)] sm:mt-10 sm:p-4 sm:pb-7">

                    <div className="relative min-h-[360px] overflow-hidden bg-zinc-200 sm:min-h-[530px]">

                      <AgeGatedImage

                        postId={post.id}

                        imageUrl={post.imageUrl}

                        contentRating={post.contentRating}

                        alt={`Post by @${post.handle}`}

                        priority={true}

                        className="h-full min-h-[360px] w-full object-cover sm:min-h-[530px]"

                      />



                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-white/10" />

                    </div>



                    <div className="flex items-center justify-between gap-3 px-1 pt-4">

                      <p className="font-black italic tracking-[-0.04em] text-zinc-950 sm:text-lg">

                        A moment worth keeping.

                      </p>



                      <HeartSticker className="h-9 w-9 rotate-[12deg]" />

                    </div>

                  </div>



                  {/* Image stickers */}

                  <StarSticker

                    className="absolute -right-2 top-[42%] z-30 h-16 w-16 rotate-[20deg] sm:right-2 sm:h-24 sm:w-24"

                    color="#38bdf8"

                  />



                  <HeartSticker className="absolute -left-2 bottom-40 z-30 h-16 w-16 rotate-[-15deg] sm:left-2 sm:h-24 sm:w-24" />



                  <div className="absolute bottom-16 right-3 z-30 rotate-[7deg] rounded-xl border-2 border-zinc-950 bg-cyan-300 px-3 py-3 text-center text-sm font-black leading-tight shadow-[4px_4px_0_#18181b] sm:right-8 sm:px-5 sm:py-4 sm:text-lg">

                    GOOD

                    <br />

                    VIBES

                    <br />

                    ONLY ♥

                  </div>



                  {/* Handwritten phrase */}

                  <div className="relative z-10 mt-8 flex items-center justify-between gap-5">

                    <p className="max-w-[220px] text-xl font-black leading-[0.95] tracking-[-0.06em] sm:text-3xl">

                      You look

                      <br />

                      amazing

                      <br />

                      today.

                    </p>



                    <ScribbleArrow className="w-32 sm:w-48" />

                  </div>

                </div>



                {/* Right details area */}

                <div className="relative overflow-hidden bg-[#fffaf4] px-6 pb-8 pt-8 sm:px-10 sm:pb-10 sm:pt-12">

                  <div className="absolute -right-20 top-20 h-56 w-56 rounded-full bg-pink-200/40 blur-3xl" />

                  <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-yellow-200/30 blur-3xl" />



                  <div className="relative z-10">

                    {settings.includeCreator && (

                      <div className="flex items-center gap-3">

                        <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-zinc-950 bg-indigo-200 text-2xl font-black shadow-[3px_3px_0_#18181b]">

                          {post.handle

                            .replace(/^@/, "")

                            .slice(0, 1)

                            .toUpperCase()}

                        </div>



                        <div className="min-w-0">

                          <p className="truncate text-xl font-black tracking-[-0.06em]">

                            @{post.handle.replace(/^@/, "")}

                          </p>



                          <p className="text-xs font-bold text-zinc-500">

                            Creating a brighter internet

                          </p>

                        </div>

                      </div>

                    )}



                    {settings.includeCreator && (

                      <div className="my-7 h-[3px] w-full bg-zinc-950 sm:my-9" />

                    )}



                    {settings.includeCaption && post.caption && (

                      <div>

                        <p className="mb-4 text-[10px] font-black uppercase tracking-[0.3em] text-pink-500">

                          A little note

                        </p>



                        <p className="whitespace-pre-wrap text-3xl font-black leading-[0.95] tracking-[-0.075em] text-zinc-950 sm:text-5xl">

                          {post.caption}

                        </p>

                      </div>

                    )}



                    {/* Stats */}

                    {(settings.includeBid ||

                      settings.includeProfileVisits) && (

                      <div className="mt-9 grid gap-3 sm:mt-12">

                        {settings.includeBid && (

                          <div className="relative rotate-[-2deg] border-2 border-zinc-950 bg-pink-200 px-4 py-4 shadow-[4px_4px_0_#18181b]">

                            <div className="absolute -right-2 -top-4">

                              <HeartSticker className="h-9 w-9 rotate-[15deg]" />

                            </div>



                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">

                              Current bid

                            </p>



                            <p className="mt-1 text-4xl font-black tracking-[-0.08em] text-zinc-950 sm:text-5xl">

                              {money.format(post.bid)}

                            </p>

                          </div>

                        )}



                        {settings.includeProfileVisits && (

                          <div className="rotate-[2deg] border-2 border-zinc-950 bg-yellow-200 px-4 py-4 shadow-[4px_4px_0_#18181b]">

                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">

                              Lifetime profile visits

                            </p>



                            <p className="mt-1 text-4xl font-black tracking-[-0.08em] text-zinc-950 sm:text-5xl">

                              {post.profileClickCount.toLocaleString()}

                            </p>

                          </div>

                        )}

                      </div>

                    )}



                    {/* Artistic message */}

                    <div className="mt-10 sm:mt-14">

                      <StickerText

                        className="max-w-[230px] bg-cyan-300 text-xl"

                        rotate="rotate-[3deg]"

                      >

                        Stay creative.

                        <br />

                        Stay kind. ♥

                      </StickerText>

                    </div>



                    {/* Bottom branding */}

                    <div className="mt-12 sm:mt-20">

                      <div className="mb-5 h-[3px] w-full bg-zinc-950" />



                      <div className="flex items-end justify-between gap-4">

                        {settings.includeBranding ? (

                          <div>

                            <p className="text-xl font-black tracking-[-0.07em]">

                              photobid

                              <span className="text-pink-500">.space</span>

                            </p>



                            <p className="mt-1 max-w-[190px] text-[10px] font-black uppercase leading-relaxed tracking-[0.13em] text-zinc-500">

                              Real creators.

                              <br />

                              Real support.

                              <br />

                              A kinder internet.

                            </p>

                          </div>

                        ) : (

                          <div />

                        )}



                        {settings.includeProfileLink &&

                          post.socialUrl && (

                            <a

                              href={post.socialUrl}

                              target="_blank"

                              rel="noreferrer"

                              onClick={trackProfileClick}

                              aria-label={`Visit @${post.handle}'s social profile`}

                              className="flex h-14 w-14 shrink-0 rotate-[8deg] items-center justify-center rounded-full border-2 border-zinc-950 bg-indigo-500 text-3xl font-black text-white shadow-[4px_4px_0_#18181b] transition hover:rotate-0 hover:bg-pink-500"

                            >

                              ↗

                            </a>

                          )}

                      </div>

                    </div>

                  </div>

                </div>

              </div>



              {/* Artwork footer */}

              {settings.includeBranding && (

                <footer className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-zinc-950 bg-yellow-200 px-5 py-5 sm:px-10">

                  <div className="flex items-center gap-2">

                    <DoodleSparkle className="h-7 w-7" />



                    <p className="text-xs font-black uppercase tracking-[0.12em]">

                      More than content.

                      <br />

                      A kinder internet.

                    </p>

                  </div>



                  <p className="text-sm font-black italic">

                    Capture the good stuff ♥

                  </p>

                </footer>

              )}



              {/* Extra floating stickers */}

              <StarSticker

                className="absolute bottom-5 left-5 z-30 hidden h-12 w-12 rotate-[15deg] sm:block"

                color="#facc15"

              />



              <HeartSticker className="absolute bottom-4 right-24 z-30 hidden h-12 w-12 rotate-[-12deg] sm:block" />

            </div>



            {/* Customization panel */}

            <section className="mx-auto mt-8 max-w-6xl">

              <div className="overflow-hidden rounded-[2rem] border-2 border-zinc-950 bg-white shadow-[6px_7px_0_#18181b]">

                <button

                  type="button"

                  onClick={() => setShowCustomizer((value) => !value)}

                  className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-7"

                >

                  <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 rotate-[-5deg] items-center justify-center rounded-2xl border-2 border-zinc-950 bg-pink-200 text-2xl shadow-[3px_3px_0_#18181b]">

                      ✦

                    </div>



                    <div>

                      <p className="text-base font-black tracking-[-0.03em]">

                        Customize your capture

                      </p>



                      <p className="mt-1 text-xs font-medium text-zinc-400">

                        {includedCount} details included in your artwork

                      </p>

                    </div>

                  </div>



                  <span

                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 border-zinc-950 bg-yellow-200 font-black transition ${

                      showCustomizer ? "rotate-180" : ""

                    }`}

                  >

                    ↓

                  </span>

                </button>



                {showCustomizer && (

                  <div className="border-t-2 border-zinc-950 bg-[#fffaf4] px-5 pb-6 pt-5 sm:px-7 sm:pb-7">

                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                      <SettingToggle

                        label="Creator handle"

                        description="Show the creator identity."

                        checked={settings.includeCreator}

                        onChange={(value) =>

                          updateSetting("includeCreator", value)

                        }

                      />



                      <SettingToggle

                        label="Current bid"

                        description="Display the current bid amount."

                        checked={settings.includeBid}

                        onChange={(value) =>

                          updateSetting("includeBid", value)

                        }

                      />



                      <SettingToggle

                        label="Profile visits"

                        description="Include the profile visit count."

                        checked={settings.includeProfileVisits}

                        onChange={(value) =>

                          updateSetting("includeProfileVisits", value)

                        }

                      />



                      <SettingToggle

                        label="Caption"

                        description="Include the post caption."

                        checked={settings.includeCaption}

                        onChange={(value) =>

                          updateSetting("includeCaption", value)

                        }

                      />



                      <SettingToggle

                        label="Branding"

                        description="Show photobid.space branding."

                        checked={settings.includeBranding}

                        onChange={(value) =>

                          updateSetting("includeBranding", value)

                        }

                      />



                      <SettingToggle

                        label="Profile arrow"

                        description="Show the creator's social link."

                        checked={settings.includeProfileLink}

                        onChange={(value) =>

                          updateSetting("includeProfileLink", value)

                        }

                      />

                    </div>



                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                      <button

                        type="button"

                        onClick={resetSettings}

                        className="text-xs font-black text-zinc-400 underline-offset-4 transition hover:text-pink-500 hover:underline"

                      >

                        Reset defaults

                      </button>



                      <button

                        type="button"

                        onClick={captureAndShare}

                        disabled={sharing}

                        className="flex items-center justify-center gap-3 rounded-full border-2 border-zinc-950 bg-pink-500 px-7 py-4 text-sm font-black text-white shadow-[4px_4px_0_#18181b] transition hover:-translate-y-0.5 hover:bg-indigo-500 hover:shadow-[6px_6px_0_#18181b] disabled:cursor-wait disabled:opacity-60"

                      >

                        <span className="text-xl">

                          {sharing ? "◌" : "↗"}

                        </span>



                        {sharing

                          ? "Creating artwork..."

                          : "Capture & Share"}



                        {!sharing && <span>→</span>}

                      </button>

                    </div>

                  </div>

                )}

              </div>



              <p className="mt-4 text-center text-xs font-medium text-zinc-400">

                Customize the details, then save your little piece of art.

              </p>



              {shareMessage && (

                <p className="mx-auto mt-4 w-fit rounded-full border-2 border-zinc-950 bg-green-200 px-5 py-2.5 text-xs font-black text-zinc-950 shadow-[3px_3px_0_#18181b]">

                  {shareMessage}

                </p>

              )}

            </section>



            {/* Post actions */}

            {post.isOwner ? (

              <div className="mx-auto mt-8 max-w-6xl">

                <PostOwnerActions
                  post={post}
                  onChanged={load}
                  allowDelete={false}
                  isOpen={openPostActionId === post.id}
                  onOpen={() => setOpenPostActionId(post.id)}
                  onClose={() => setOpenPostActionId(null)}
                />

              </div>

            ) : (

              <div className="mx-auto mt-8 max-w-6xl">

                <ReportPostButton
                  postId={post.id}
                  isOpen={openPostActionId === post.id}
                  onOpen={() => setOpenPostActionId(post.id)}
                  onClose={() => setOpenPostActionId(null)}
                />

              </div>

            )}



            {/* Live profile actions */}

            <div className="mx-auto mt-8 flex max-w-6xl flex-wrap items-center justify-center gap-4 text-sm text-zinc-500">

              {post.socialUrl && (

                <a

                  href={post.socialUrl}

                  target="_blank"

                  rel="noreferrer"

                  onClick={trackProfileClick}

                  className="rounded-full border-2 border-zinc-950 bg-white px-5 py-3 font-black text-zinc-950 shadow-[3px_3px_0_#18181b] transition hover:-translate-y-0.5 hover:bg-yellow-200"

                >

                  Visit @{post.handle.replace(/^@/, "")} ↗

                </a>

              )}



              <BoostBidButton

                postId={post.id}

                handle={post.handle}

                currentBid={post.bid}

                isOwner={post.isOwner}

                variant="primary"

                size="md"

                className="rounded-full border-2 border-zinc-950 px-6 py-3 font-black text-sm shadow-[3px_3px_0_#18181b] transition hover:-translate-y-0.5"

              />



              <button

                type="button"

                onClick={() => setShowFlexModal(true)}

                className="rounded-full border-2 border-zinc-950 bg-gradient-to-r from-blue-500 to-cyan-500 px-6 py-3 font-black text-sm text-white shadow-[3px_3px_0_#18181b] transition hover:-translate-y-0.5"

              >

                ⚡ 9:16 Story Flex Card

              </button>



              <SharePostButton

                postId={post.id}

                handle={post.handle}

                caption={post.caption}

                variant="pill"

                size="lg"

                className="rounded-full border-2 border-zinc-950 bg-white px-5 py-3 font-black text-zinc-950 shadow-[3px_3px_0_#18181b] transition hover:-translate-y-0.5 hover:bg-blue-100"

              />



              <span className="rounded-full border-2 border-zinc-950 bg-white px-5 py-3 text-xs font-black text-zinc-950 shadow-[3px_3px_0_#18181b]">

                {post.profileClickCount.toLocaleString()} profile visits

              </span>

            </div>



            {/* 9:16 Story Flex Card Modal */}

            <FlexCardModal

              isOpen={showFlexModal}

              onClose={() => setShowFlexModal(false)}

              post={post}

            />

          </>

        )}

      </div>

    </main>

  );

}