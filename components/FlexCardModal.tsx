"use client";

import { useRef, useState } from "react";
import Image from "next/image";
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
  "OUTBID ME IF YOU CAN. ⚡",
  "CROWN SECURED ON PHOTOBID 👑",
  "OWNING THE INTERNET'S BILLBOARD 🔥",
  "TOP 3 SPOTLIGHT LOCKED 🏆",
];

const THEMES = [
  { id: "neon", name: "Dark Neon", bg: "bg-[#09090b]", border: "border-fuchsia-500/50", glow: "from-fuchsia-600/30 via-violet-600/20 to-cyan-500/30" },
  { id: "gold", name: "Cyber Gold", bg: "bg-[#100e08]", border: "border-amber-500/50", glow: "from-amber-500/30 via-orange-500/20 to-yellow-500/30" },
  { id: "ocean", name: "Deep Ocean", bg: "bg-[#050b14]", border: "border-cyan-500/50", glow: "from-cyan-500/30 via-blue-600/20 to-indigo-500/30" },
];

export default function FlexCardModal({
  isOpen,
  onClose,
  post,
}: FlexCardModalProps) {
  const [headline, setHeadline] = useState(HEADLINES[0]);
  const [selectedTheme, setSelectedTheme] = useState(THEMES[0]);
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  async function handleDownload() {
    if (!cardRef.current) return;
    try {
      setDownloading(true);
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });

      const link = document.createElement("a");
      link.download = `photobid-flex-story-${post.handle.replace(/[^a-z0-9]/gi, "")}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Story capture error:", err);
    } finally {
      setDownloading(false);
    }
  }

  async function handleShareNative() {
    if (!cardRef.current) return;
    try {
      setDownloading(true);
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2 });
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], "photobid-story.png", { type: "image/png" });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `Ranked on PhotoBid: ${post.handle}`,
          text: `Check out my spotlight on PhotoBid! Outbid me if you can at photobid.space/post/${post.id}`,
        });
      } else {
        handleDownload();
      }
    } catch {
      handleDownload();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-900 text-white shadow-2xl dark:border-white/10 max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 p-4 sm:p-5 shrink-0">
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-fuchsia-400">
              ⚡ Viral Story Generator
            </span>
            <h3 className="text-lg font-black tracking-tight text-white">
              9:16 Social Story Flex Card
            </h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 transition"
          >
            ✕
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 grid gap-6 md:grid-cols-12 items-center">
          {/* Left: 9:16 Preview Card */}
          <div className="md:col-span-6 flex justify-center">
            <div
              ref={cardRef}
              className={`relative aspect-[9/16] w-[260px] sm:w-[280px] overflow-hidden rounded-[2rem] border-2 p-5 flex flex-col justify-between shadow-2xl ${selectedTheme.bg} ${selectedTheme.border}`}
            >
              {/* Background ambient glow */}
              <div
                className={`pointer-events-none absolute -inset-2 bg-gradient-to-br ${selectedTheme.glow} blur-2xl opacity-70`}
              />

              {/* Card Top: Branding & Rank Badge */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-fuchsia-500 text-xs font-black text-white">
                    P
                  </span>
                  <span className="text-[11px] font-black tracking-tight text-white">
                    photobid<span className="text-fuchsia-400">.space</span>
                  </span>
                </div>

                <div className="rounded-full bg-white/15 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-amber-300 backdrop-blur-md border border-white/20">
                  {post.rank ? `👑 RANK #${post.rank}` : "👑 BILLBOARD LEADER"}
                </div>
              </div>

              {/* Card Center: Post Photo */}
              <div className="relative z-10 my-auto py-2">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border-2 border-white/20 shadow-xl bg-zinc-800">
                  {post.imageUrl ? (
                    <Image
                      src={post.imageUrl}
                      alt={post.handle}
                      fill
                      className="object-cover"
                      crossOrigin="anonymous"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-zinc-800 text-4xl">
                      👑
                    </div>
                  )}
                </div>

                {/* Winning Bid Badge floating */}
                <div className="mt-3 flex items-center justify-between rounded-xl bg-black/60 p-2.5 backdrop-blur-md border border-white/10">
                  <div>
                    <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
                      Winning Bid
                    </div>
                    <div className="text-base font-black text-emerald-400">
                      ${post.bid ? post.bid.toFixed(2) : "0.00"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider">
                      Spotlight
                    </div>
                    <div className="text-xs font-black text-white truncate max-w-[100px]">
                      {post.handle}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Bottom: Punchline & Call to Action */}
              <div className="relative z-10 space-y-2">
                <div className="rounded-xl bg-gradient-to-r from-fuchsia-600 via-violet-600 to-cyan-600 p-2.5 text-center text-xs font-black tracking-tight text-white shadow-lg">
                  {headline}
                </div>
                <div className="text-center text-[9px] font-semibold text-zinc-400">
                  Compete on photobid.space • Own the Spotlight
                </div>
              </div>
            </div>
          </div>

          {/* Right: Customization Controls */}
          <div className="md:col-span-6 space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Choose Story Punchline
              </label>
              <div className="space-y-1.5">
                {HEADLINES.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHeadline(h)}
                    className={`w-full rounded-xl p-2.5 text-left text-xs font-bold transition border ${
                      headline === h
                        ? "border-fuchsia-500 bg-fuchsia-500/20 text-white"
                        : "border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10"
                    }`}
                  >
                    {h}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-400 mb-2">
                Story Color Palette
              </label>
              <div className="grid grid-cols-3 gap-2">
                {THEMES.map((th) => (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setSelectedTheme(th)}
                    className={`rounded-xl p-2 text-center text-xs font-bold border transition ${
                      selectedTheme.id === th.id
                        ? "border-fuchsia-500 bg-white/15 text-white"
                        : "border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10"
                    }`}
                  >
                    {th.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleDownload}
                disabled={downloading}
                className="w-full rounded-full bg-gradient-to-r from-fuchsia-500 to-cyan-500 py-3 text-xs font-black uppercase tracking-wider text-white shadow-lg transition hover:scale-[1.02] disabled:opacity-50"
              >
                {downloading ? "Generating High-Res Story..." : "📥 Download 9:16 Story Card"}
              </button>

              <button
                type="button"
                onClick={handleShareNative}
                disabled={downloading}
                className="w-full rounded-full border border-white/20 bg-white/10 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                📲 Share to Social Stories Directly
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
