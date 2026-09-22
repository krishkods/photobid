"use client";

import { useRef, useState } from "react";

export default function ProductTutorial() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = async () => {
    if (!videoRef.current) return;

    try {
      await videoRef.current.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("Unable to play tutorial video:", error);
    }
  };

  const handlePause = () => {
    setIsPlaying(false);
  };

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-6 pt-20 lg:px-10">
      <div className="mx-auto max-w-4xl">
        {/* Section heading */}
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-fuchsia-500">
            See it in action
          </p>

          <h2 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
            Your spotlight starts here.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-zinc-500 dark:text-zinc-400">
            Watch how easy it is to publish your image, place a bid, and get
            discovered by the community.
          </p>
        </div>

        {/* Video container */}
        <div className="group relative overflow-hidden rounded-[2rem] border border-zinc-200/80 bg-white p-2 shadow-[0_24px_90px_rgba(24,24,27,0.08)] dark:border-white/10 dark:bg-white/[0.03]">
          <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-zinc-950">
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              src="/videos/photobid-tutorial.mp4"
              poster="/images/tutorial-poster.jpg"
              playsInline
              preload="metadata"
              controls={isPlaying}
              onPause={handlePause}
              onEnded={handlePause}
            />

            {/* Custom play button */}
            {!isPlaying && (
              <button
                type="button"
                onClick={handlePlay}
                aria-label="Play Photobid tutorial"
                className="absolute inset-0 flex items-center justify-center bg-black/20 transition hover:bg-black/30"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-zinc-950 shadow-2xl transition duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
                  <svg
                    viewBox="0 0 24 24"
                    className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8"
                    aria-hidden="true"
                  >
                    <path d="M8 5.5v13L19 12 8 5.5Z" />
                  </svg>
                </span>
              </button>
            )}

            {/* Small label */}
            <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white backdrop-blur-md">
              Quick tutorial · 30 sec
            </div>
          </div>
        </div>

        {/* Supporting information */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-500" />
            Upload your image
          </span>

          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
            Place a bid
          </span>

          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
            Get discovered
          </span>
        </div>
      </div>
    </section>
  );
}