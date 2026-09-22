"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  postId?: string;
  imageUrl: string | null;
  contentRating?: "general" | "nsfw";
  alt: string;
  className?: string;
};

export default function AgeGatedImage({
  postId,
  imageUrl,
  contentRating = "general",
  alt,
  className = "",
}: Props) {
  const router = useRouter();

  const [allowed, setAllowed] = useState(
    () =>
      typeof window !== "undefined" &&
      window.sessionStorage.getItem("photobid-age-confirmed") === "1"
  );

  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);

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
      .then(setResolvedUrl)
      .catch(() => setResolvedUrl(null));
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

  // General image
  if (contentRating !== "nsfw") {
    return imageUrl ? (
      <button
        type="button"
        onClick={openPost}
        disabled={!postId}
        className={`block cursor-pointer disabled:cursor-default ${className}`}
        aria-label={`View post: ${alt}`}
      >
        <img
          src={imageUrl}
          alt={alt}
          className="block h-full w-full object-cover"
        />
      </button>
    ) : (
      <div
        className={className}
        aria-label="Image unavailable"
      />
    );
  }

  // NSFW image after age confirmation
  if (allowed && resolvedUrl) {
    return (
      <button
        type="button"
        onClick={openPost}
        disabled={!postId}
        className={`block cursor-pointer disabled:cursor-default ${className}`}
        aria-label={`View post: ${alt}`}
      >
        <img
          src={resolvedUrl}
          alt={alt}
          className="block h-full w-full object-cover"
        />
      </button>
    );
  }

  // NSFW age gate
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-zinc-200 ${className}`}
    >
      <div
        className="absolute inset-0 bg-zinc-400/40 blur-2xl"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-4 max-w-xs rounded-2xl border border-white/70 bg-white/90 p-4 text-center text-zinc-900 shadow-lg">
        <p className="text-xs font-black uppercase tracking-widest">
          18+ / NSFW
        </p>

        <p className="mt-2 text-xs leading-5">
          This image is intended for adults.
        </p>

        {allowed ? (
          <p className="mt-3 text-xs text-zinc-500">
            Loading after consent...
          </p>
        ) : (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              confirmAge();
            }}
            className="mt-3 rounded-lg bg-zinc-950 px-3 py-2 text-xs font-bold text-white"
          >
            I am 18 or older
          </button>
        )}
      </div>
    </div>
  );
}