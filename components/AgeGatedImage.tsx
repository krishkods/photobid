"use client";

import { useEffect, useState } from "react";

type Props = { postId?: string; imageUrl: string | null; contentRating?: "general" | "nsfw"; alt: string; className?: string };

export default function AgeGatedImage({ postId, imageUrl, contentRating = "general", alt, className = "" }: Props) {
  const [allowed, setAllowed] = useState(() => typeof window !== "undefined" && window.sessionStorage.getItem("photobid-age-confirmed") === "1");
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!allowed || contentRating !== "nsfw" || !postId || resolvedUrl) return;
    fetch(`/api/posts/${postId}`, { headers: { "x-nsfw-consent": "1" }, cache: "no-store" })
      .then(async (response) => response.ok ? (await response.json()).post?.imageUrl ?? null : null)
      .then(setResolvedUrl);
  }, [allowed, contentRating, postId, resolvedUrl]);

  function confirmAge() {
    window.sessionStorage.setItem("photobid-age-confirmed", "1");
    setAllowed(true);
  }

  if (contentRating !== "nsfw") return imageUrl ? <img src={imageUrl} alt={alt} className={className} /> : <div className={className} aria-label="Image unavailable" />;
  if (allowed && resolvedUrl) return <img src={resolvedUrl} alt={alt} className={className} />;

  return (
    <div className={`relative flex items-center justify-center overflow-hidden bg-zinc-200 ${className}`}>
      <div className="absolute inset-0 bg-zinc-400/40 blur-2xl" aria-hidden="true" />
      <div className="relative z-10 mx-4 max-w-xs rounded-2xl border border-white/70 bg-white/90 p-4 text-center text-zinc-900 shadow-lg">
        <p className="text-xs font-black uppercase tracking-widest">18+ / NSFW</p>
        <p className="mt-2 text-xs leading-5">This image is intended for adults.</p>
        {allowed ? <p className="mt-3 text-xs text-zinc-500">Loading after consent...</p> : <button type="button" onClick={(event) => { event.stopPropagation(); confirmAge(); }} className="mt-3 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-bold text-white">I am 18 or older</button>}
      </div>
    </div>
  );
}
