"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { createPortal } from "react-dom";
import { toPng } from "html-to-image";

interface FlexCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: {
    id: string;
    handle: string;
    imageUrl: string | null;
    bid: number;
    caption?: string;
    rank?: number;
  };
}

const HEADLINES = [
  "OUTBID ME IF YOU CAN.",
  "CROWN SECURED ON PHOTOBID.",
  "OWNING THE SPOTLIGHT.",
  "TOP 3 SPOTLIGHT LOCKED.",
];

const THEMES = [
  {
    id: "paper",
    name: "Warm Paper",
    background: "#f1eee7",
    text: "#181818",
    muted: "#77736b",
    accent: "#a67c32",
    border: "#d7d0c3",
  },
  {
    id: "black",
    name: "Soft Black",
    background: "#171717",
    text: "#f5f5f0",
    muted: "#a1a1aa",
    accent: "#d6ad5b",
    border: "#3f3f46",
  },
  {
    id: "olive",
    name: "Muted Olive",
    background: "#e7e8dc",
    text: "#24291f",
    muted: "#777c6c",
    accent: "#687052",
    border: "#c8cbb9",
  },
];

export default function FlexCardModal({
  isOpen,
  onClose,
  post,
}: FlexCardModalProps) {
  const [mounted, setMounted] = useState(false);
  const [headline, setHeadline] = useState(HEADLINES[0]);
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0]);
  const [downloading, setDownloading] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  async function generateStoryImage() {
    if (!cardRef.current) return null;

    return await toPng(cardRef.current, {
      cacheBust: true,
      pixelRatio: 3,
      backgroundColor: selectedTheme.background,
    });
  }

  async function handleDownload() {
    try {
      setDownloading(true);

      const dataUrl = await generateStoryImage();
      if (!dataUrl) return;

      const link = document.createElement("a");

      link.download = `photobid-story-${post.handle.replace(
        /[^a-z0-9]/gi,
        ""
      )}.png`;

      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Story download error:", error);
    } finally {
      setDownloading(false);
    }
  }

  async function handleShareNative() {
    try {
      setDownloading(true);

      const dataUrl = await generateStoryImage();
      if (!dataUrl) return;

      const response = await fetch(dataUrl);
      const blob = await response.blob();

      const file = new File([blob], "photobid-story.png", {
        type: "image/png",
      });

      if (
        typeof navigator !== "undefined" &&
        navigator.canShare?.({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: `Ranked on PhotoBid: ${post.handle}`,
          text: `Check out my PhotoBid spotlight: photobid.space/post/${post.id}`,
        });
      } else {
        await handleDownload();
      }
    } catch (error) {
      console.error("Share error:", error);

      try {
        await handleDownload();
      } catch (downloadError) {
        console.error("Fallback download error:", downloadError);
      }
    } finally {
      setDownloading(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[999999] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="flex-card-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[94dvh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-[#faf9f6] text-zinc-900 shadow-2xl dark:border-white/10 dark:bg-[#181818] dark:text-white">
        {/* HEADER */}
        <header className="flex shrink-0 items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-white/10 sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a67c32]">
              PhotoBid Studio
            </p>

            <h2
              id="flex-card-title"
              className="mt-1 text-lg font-semibold tracking-tight"
            >
              Create a story card
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 text-lg text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:border-white/10 dark:hover:bg-white/10 dark:hover:text-white"
          >
            ×
          </button>
        </header>

        {/* BODY */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-12 lg:gap-10">
            {/* PREVIEW */}
            <div className="flex flex-col items-center lg:col-span-6">
              <div className="mb-4 flex w-full max-w-[300px] items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                  Live preview
                </span>

                <span className="text-[10px] text-zinc-400">
                  9:16 · HD
                </span>
              </div>

              <div
                ref={cardRef}
                className="relative flex aspect-[9/16] w-[min(76vw,300px)] flex-col justify-between overflow-hidden rounded-xl border p-5"
                style={{
                  backgroundColor: selectedTheme.background,
                  borderColor: selectedTheme.border,
                  color: selectedTheme.text,
                }}
              >
                {/* TOP BRANDING */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-black"
                      style={{
                        backgroundColor: selectedTheme.accent,
                        color: selectedTheme.background,
                      }}
                    >
                      P
                    </div>

                    <span className="text-[11px] font-bold tracking-tight">
                      photobid<span style={{ color: selectedTheme.accent }}>.space</span>
                    </span>
                  </div>

                  <span
                    className="text-[9px] font-bold uppercase tracking-wider"
                    style={{ color: selectedTheme.muted }}
                  >
                    {post.rank ? `Rank #${post.rank}` : "Spotlight"}
                  </span>
                </div>

                {/* IMAGE */}
                <div className="relative z-10 my-auto py-5">
                  <div
                    className="relative aspect-square w-full overflow-hidden rounded-lg border"
                    style={{
                      borderColor: selectedTheme.border,
                      backgroundColor: selectedTheme.border,
                    }}
                  >
                    {post.imageUrl ? (
                      <Image
                        src={post.imageUrl}
                        alt={post.handle}
                        fill
                        sizes="300px"
                        className="object-cover"
                        crossOrigin="anonymous"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-4xl">
                        ♛
                      </div>
                    )}
                  </div>

                  {/* INFO */}
                  <div
                    className="mt-3 flex items-end justify-between border-b pb-3"
                    style={{ borderColor: selectedTheme.border }}
                  >
                    <div>
                      <p
                        className="text-[8px] font-bold uppercase tracking-wider"
                        style={{ color: selectedTheme.muted }}
                      >
                        Winning bid
                      </p>

                      <p className="mt-1 text-xl font-semibold">
                        ${post.bid ? post.bid.toFixed(2) : "0.00"}
                      </p>
                    </div>

                    <div className="max-w-[110px] text-right">
                      <p
                        className="text-[8px] font-bold uppercase tracking-wider"
                        style={{ color: selectedTheme.muted }}
                      >
                        Creator
                      </p>

                      <p className="mt-1 truncate text-xs font-semibold">
                        {post.handle}
                      </p>
                    </div>
                  </div>
                </div>

                {/* FOOTER */}
                <div className="relative z-10">
                  <p
                    className="text-center text-[17px] font-black leading-[1.05] tracking-tight"
                    style={{ color: selectedTheme.text }}
                  >
                    {headline}
                  </p>

                  <div
                    className="mx-auto mt-3 h-px w-10"
                    style={{ backgroundColor: selectedTheme.accent }}
                  />

                  <p
                    className="mt-3 text-center text-[8px] font-semibold uppercase tracking-[0.15em]"
                    style={{ color: selectedTheme.muted }}
                  >
                    Own the spotlight
                  </p>
                </div>
              </div>

              <p className="mt-4 text-center text-[10px] text-zinc-400">
                Your card updates as you customize it.
              </p>
            </div>

            {/* CONTROLS */}
            <div className="flex flex-col justify-center lg:col-span-6">
              <div className="mb-7">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#a67c32]">
                  Customize
                </p>

                <h3 className="mt-2 text-2xl font-semibold tracking-tight">
                  Make your moment yours.
                </h3>

                <p className="mt-3 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                  Choose a simple message and visual style for sharing your
                  PhotoBid achievement.
                </p>
              </div>

              {/* HEADLINES */}
              <div>
                <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Headline
                </label>

                <div className="space-y-2">
                  {HEADLINES.map((item) => {
                    const isSelected = headline === item;

                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setHeadline(item)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-semibold transition ${
                          isSelected
                            ? "border-[#a67c32] bg-[#a67c32]/10 text-[#a67c32]"
                            : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:border-white/25"
                        }`}
                      >
                        <span>{item}</span>

                        <span
                          className={`ml-3 text-xs ${
                            isSelected ? "opacity-100" : "opacity-0"
                          }`}
                        >
                          ✓
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* THEMES */}
              <div className="mt-7">
                <label className="mb-3 block text-xs font-bold uppercase tracking-wider text-zinc-500">
                  Color palette
                </label>

                <div className="grid grid-cols-3 gap-2.5">
                  {THEMES.map((theme) => {
                    const isSelected = selectedTheme.id === theme.id;

                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setSelectedTheme(theme)}
                        className={`rounded-xl border p-2 text-left transition ${
                          isSelected
                            ? "border-[#a67c32] ring-1 ring-[#a67c32]"
                            : "border-zinc-200 hover:border-zinc-400 dark:border-white/10 dark:hover:border-white/25"
                        }`}
                      >
                        <div
                          className="relative h-14 overflow-hidden rounded-lg"
                          style={{
                            backgroundColor: theme.background,
                            border: `1px solid ${theme.border}`,
                          }}
                        >
                          <div
                            className="absolute bottom-2 left-2 right-2 h-1.5 rounded-full"
                            style={{
                              backgroundColor: theme.accent,
                            }}
                          />

                          {isSelected && (
                            <span
                              className="absolute right-1.5 top-1.5 text-[10px] font-black"
                              style={{ color: theme.accent }}
                            >
                              ✓
                            </span>
                          )}
                        </div>

                        <p className="mt-2 truncate text-[10px] font-semibold text-zinc-600 dark:text-zinc-300">
                          {theme.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* DETAILS */}
              <div className="mt-7 border-y border-zinc-200 py-4 dark:border-white/10">
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-xs text-zinc-500">
                    Creator
                  </span>

                  <span className="max-w-[180px] truncate text-xs font-semibold">
                    {post.handle}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1.5">
                  <span className="text-xs text-zinc-500">
                    Winning bid
                  </span>

                  <span className="text-xs font-semibold">
                    ${post.bid.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between py-1.5">
                  <span className="text-xs text-zinc-500">
                    Format
                  </span>

                  <span className="text-xs font-semibold">
                    9:16 PNG
                  </span>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="mt-7 space-y-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#a67c32] px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#916b2b] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  ↓
                  {downloading ? "Preparing card..." : "Download story"}
                </button>

                <button
                  type="button"
                  onClick={handleShareNative}
                  disabled={downloading}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-zinc-300 bg-transparent px-5 py-3 text-xs font-bold uppercase tracking-wider text-zinc-700 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:text-white dark:hover:bg-white/10"
                >
                  ↗ Share directly
                </button>
              </div>

              <p className="mt-4 text-center text-[10px] leading-4 text-zinc-400">
                Generated locally in your browser. No new post or payment
                will be created.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}