"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  postId?: string;
  imageUrl: string | null;
  contentRating?: "general" | "nsfw";
  alt: string;
  className?: string;
  priority?: boolean;
};

export default function AgeGatedImage({
  postId,
  imageUrl,
  contentRating = "general",
  alt,
  className = "",
  priority = false,
}: Props) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const [allowed, setAllowed] = useState(
    () =>
      typeof window !== "undefined" &&
      window.sessionStorage.getItem("photobid-age-confirmed") === "1"
  );

  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);

  // If image is already cached in browser memory, show immediately without flashing placeholder
  useEffect(() => {
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, [imageUrl, resolvedUrl]);

  useEffect(() => {
    if (!allowed || contentRating !== "nsfw" || !postId || resolvedUrl) {
      return;
    }

    fetch(`/api/posts/${postId}`, {
      headers: { "x-nsfw-consent": "1" },
      cache: "no-store",
    })
      .then(async (response) =>
        response.ok ? (await response.json()).post?.imageUrl ?? null : null
      )
      .then((url) => {
        setResolvedUrl(url);
        if (!url) setHasError(true);
      })
      .catch(() => {
        setResolvedUrl(null);
        setHasError(true);
      });
  }, [allowed, contentRating, postId, resolvedUrl]);

  function confirmAge() {
    window.sessionStorage.setItem("photobid-age-confirmed", "1");
    setAllowed(true);
  }

  function openPost() {
    if (postId) {
      window.open(`/post/${postId}`, "_blank", "noopener,noreferrer");
    }
  }

  // 1. Missing or Broken Image Fallback Placeholder
  if (hasError || (!imageUrl && contentRating !== "nsfw")) {
    return (
      <div
        className={`relative flex min-h-[220px] w-full items-center justify-center overflow-hidden rounded-[inherit] bg-gradient-to-br from-zinc-100 via-zinc-200/50 to-zinc-100 p-6 dark:from-zinc-900/90 dark:via-zinc-800/40 dark:to-zinc-950 ${className}`}
        aria-label="Image unavailable"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-fuchsia-500/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-cyan-500/10 blur-2xl" />

        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/90 text-zinc-400 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-zinc-500">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
          <span className="text-xs font-black tracking-tight text-zinc-700 dark:text-zinc-300">
            PhotoBid Spotlight
          </span>
          <span className="mt-0.5 text-[10px] font-semibold text-zinc-400 dark:text-zinc-500">
            Artwork loading preview
          </span>
        </div>
      </div>
    );
  }

  // 2. NSFW Age Gating Screen
  if (contentRating === "nsfw" && (!allowed || !resolvedUrl)) {
    return (
      <div
        className={`relative flex min-h-[240px] items-center justify-center overflow-hidden rounded-[inherit] bg-zinc-900/90 ${className}`}
      >
        <div
          className="absolute inset-0 bg-gradient-to-tr from-fuchsia-950/40 via-zinc-900 to-violet-950/40 blur-xl"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-4 max-w-xs rounded-2xl border border-white/10 bg-zinc-950/80 p-5 text-center text-white shadow-2xl backdrop-blur-xl">
          <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
            🔞
          </div>
          <p className="text-xs font-black uppercase tracking-widest text-rose-400">
            18+ / Sensitive Content
          </p>

          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
            This moment was marked as mature by its creator.
          </p>

          {allowed ? (
            <div className="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-400">
              <span className="h-3 w-3 animate-spin rounded-full border-2 border-white/20 border-t-white" />
              <span>Unlocking content…</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                confirmAge();
              }}
              className="mt-3.5 rounded-full bg-white px-4 py-2 text-xs font-black text-zinc-950 shadow-lg transition hover:scale-105 hover:bg-zinc-200 active:scale-95"
            >
              I am 18 or older ↗
            </button>
          )}
        </div>
      </div>
    );
  }

  // Active Image URL (General or NSFW verified)
  const activeUrl = contentRating === "nsfw" ? resolvedUrl : imageUrl;

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[inherit]">
      {/* Beautiful Shimmer & Skeleton Placeholder while downloading */}
      {!isLoaded && (
        <div
          className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden bg-gradient-to-tr from-zinc-100 via-zinc-200/70 to-zinc-100 dark:from-zinc-900 dark:via-zinc-800/80 dark:to-zinc-900"
          aria-hidden="true"
        >
          {/* Subtle animated shimmer gradient */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent" />
          
          {/* Ambient soft glow */}
          <div className="absolute h-28 w-28 rounded-full bg-fuchsia-500/10 blur-2xl" />

          {/* Elegant geometric placeholder watermark */}
          <div className="relative flex flex-col items-center gap-1.5 text-zinc-400/80 dark:text-zinc-600">
            <svg
              className="h-7 w-7 animate-pulse text-zinc-300 dark:text-zinc-700"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
            <span className="text-[9px] font-black uppercase tracking-widest opacity-60">
              PhotoBid
            </span>
          </div>
        </div>
      )}

      {/* Main Image */}
      {activeUrl && (
        <button
          type="button"
          onClick={openPost}
          disabled={!postId}
          className={`relative z-10 block h-full w-full cursor-pointer disabled:cursor-default ${className}`}
          aria-label={`View post: ${alt}`}
        >
          <img
            ref={imgRef}
            src={activeUrl}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priority ? "high" : "auto"}
            onLoad={() => setIsLoaded(true)}
            onError={() => setHasError(true)}
            className={`block h-full w-full object-cover transition-all duration-500 ease-out ${
              isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-[1.02]"
            }`}
          />
        </button>
      )}
    </div>
  );
}