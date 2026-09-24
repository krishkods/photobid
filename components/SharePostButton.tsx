"use client";

import { useState } from "react";

interface SharePostButtonProps {
  postId: string;
  handle: string;
  caption?: string;
  variant?: "icon" | "pill" | "compact";
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

export default function SharePostButton({
  postId,
  handle,
  caption,
  variant = "icon",
  size = "md",
  className = "",
  label,
}: SharePostButtonProps) {
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const cleanHandle = handle ? handle.replace(/^@/, "") : "creator";

  async function handleShare(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();

    const postUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/post/${postId}`
        : `/post/${postId}`;

    const shareData = {
      title: `Post by @${cleanHandle} on PhotoBid`,
      text: caption
        ? `${caption} — by @${cleanHandle} on PhotoBid`
        : `Check out @${cleanHandle}'s post on PhotoBid!`,
      url: postUrl,
    };

    // 1. Try Native Web Share API if supported
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        setToast("Shared ✨");
        setTimeout(() => setToast(null), 2200);
        return;
      } catch (err: unknown) {
        // If user explicitly dismissed or cancelled the share dialog, do nothing
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
        // Fall through to clipboard copy fallback
      }
    }

    // 2. Fallback: Copy link to clipboard
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(postUrl);
      } else if (typeof document !== "undefined") {
        const textarea = document.createElement("textarea");
        textarea.value = postUrl;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        textarea.style.pointerEvents = "none";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopied(true);
      setToast("Link copied to clipboard! ✨");
      setTimeout(() => {
        setCopied(false);
        setToast(null);
      }, 2200);
    } catch {
      setToast("Could not copy link");
      setTimeout(() => setToast(null), 2200);
    }
  }

  // Size styling helpers
  const iconSizeClasses = {
    sm: "h-3.5 w-3.5",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  }[size];

  const buttonSizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-12 w-12 text-base",
  }[size];

  const pillPaddingClasses = {
    sm: "px-2.5 py-1 text-xs gap-1.5",
    md: "px-3.5 py-2 text-xs font-semibold gap-2",
    lg: "px-5 py-2.5 text-sm font-bold gap-2.5",
  }[size];

  return (
    <div className="relative inline-flex items-center">
      {variant === "icon" ? (
        <button
          type="button"
          onClick={handleShare}
          aria-label={copied ? "Link copied" : `Share post by @${cleanHandle}`}
          title={copied ? "Link copied!" : "Share post"}
          className={[
            "group relative flex shrink-0 items-center justify-center rounded-full border transition duration-200",
            buttonSizeClasses,
            copied
              ? "border-emerald-400 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "border-zinc-200 bg-white/80 text-zinc-500 hover:border-fuchsia-400 hover:bg-fuchsia-50 hover:text-fuchsia-500 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:border-fuchsia-400/40 dark:hover:bg-fuchsia-500/10 dark:hover:text-fuchsia-400",
            className,
          ].join(" ")}
        >
          {copied ? (
            <svg
              className={iconSizeClasses}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg
              className={`${iconSizeClasses} transition-transform group-hover:scale-110`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
          )}
        </button>
      ) : variant === "pill" ? (
        <button
          type="button"
          onClick={handleShare}
          aria-label={copied ? "Link copied" : `Share post by @${cleanHandle}`}
          title={copied ? "Link copied!" : "Share post"}
          className={[
            "group inline-flex items-center rounded-full border transition duration-200",
            pillPaddingClasses,
            copied
              ? "border-emerald-400 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
              : "border-zinc-200 bg-white/90 text-zinc-700 hover:border-fuchsia-400 hover:bg-fuchsia-50 hover:text-fuchsia-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:border-fuchsia-400/40 dark:hover:bg-fuchsia-500/10 dark:hover:text-fuchsia-300",
            className,
          ].join(" ")}
        >
          {copied ? (
            <svg
              className={iconSizeClasses}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          ) : (
            <svg
              className={`${iconSizeClasses} transition-transform group-hover:scale-110`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
          )}
          <span>{copied ? "Link copied!" : label || "Share"}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleShare}
          aria-label={copied ? "Link copied" : `Share post by @${cleanHandle}`}
          className={[
            "inline-flex items-center gap-1 text-[11px] font-semibold transition hover:text-fuchsia-500",
            copied ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-500 dark:text-zinc-400",
            className,
          ].join(" ")}
        >
          {copied ? (
            <>
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><polyline points="20 6 9 17 4 12" /></svg>
              <span>Copied!</span>
            </>
          ) : (
            <>
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" /><polyline points="16 6 12 2 8 6" /><line x1="12" y1="2" x2="12" y2="15" /></svg>
              <span>{label || "Share"}</span>
            </>
          )}
        </button>
      )}

      {/* Floating feedback tooltip/toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute -top-8 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-900 px-2 py-1 text-[10px] font-semibold text-white shadow-lg animate-in fade-in zoom-in-95 duration-150 dark:bg-white dark:text-zinc-900"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
