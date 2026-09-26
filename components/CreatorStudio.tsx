"use client";

import {
  ChangeEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { compressImage } from "@/lib/image-compression";
import { CATEGORIES, type PostCategory } from "@/lib/validation";

type CreatorStudioProps = {
  open?: boolean;
  onClose?: () => void;
};

export default function CreatorStudio({
  open = true,
  onClose,
}: CreatorStudioProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const [handle, setHandle] = useState("");
  const [socialUrl, setSocialUrl] = useState("");
  const [caption, setCaption] = useState("");

  const [uploadCategory, setUploadCategory] =
    useState<PostCategory>("Creators");

  const [contentRating, setContentRating] =
    useState<"general" | "nsfw">("general");

  const [nsfwConfirmed, setNsfwConfirmed] = useState(false);

  const [bid, setBid] = useState("5");
  const [expectedRank, setExpectedRank] =
    useState<number | null>(null);

  const [rankLoading, setRankLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [publishing, setPublishing] = useState(false);

  const [compressionProgress, setCompressionProgress] =
    useState<number | null>(null);

  const compressionRequest = useRef(0);

  /*
   * Clean up preview URL when component unmounts.
   */
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  /*
   * Close modal with Escape.
   */
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && onClose) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  /*
   * Prevent background page scrolling while modal is open.
   */
  useEffect(() => {
    if (!open || !onClose) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  /*
   * Calculate expected gallery rank from bid.
   */
  useEffect(() => {
    const bidValue = Number(bid);

    if (
      !/^\d+(?:\.\d{1,2})?$/.test(bid) ||
      !Number.isFinite(bidValue) ||
      bidValue < 1.01
    ) {
      const timer = window.setTimeout(() => {
        setExpectedRank(null);
        setRankLoading(false);
      }, 0);

      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setRankLoading(true);

      fetch(`/api/posts/rank?bid=${encodeURIComponent(bid)}`)
        .then(async (response) =>
          response.ok ? response.json() : null
        )
        .then((data) => {
          setExpectedRank(
            typeof data?.rank === "number"
              ? data.rank
              : null
          );
        })
        .catch(() => {
          setExpectedRank(null);
        })
        .finally(() => {
          setRankLoading(false);
        });
    }, 200);

    return () => window.clearTimeout(timer);
  }, [bid]);

  /*
   * Select and compress image.
   */
  async function selectImage(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const requestId = compressionRequest.current + 1;

    compressionRequest.current = requestId;

    const selected =
      event.target.files?.[0] ?? null;

    if (preview) {
      URL.revokeObjectURL(preview);
    }

    setFile(null);
    setPreview(null);
    setNotice("");

    if (!selected) {
      setCompressionProgress(null);
      return;
    }

    setCompressionProgress(0);

    try {
      const prepared = await compressImage(
        selected,
        (progress) => {
          if (
            compressionRequest.current ===
            requestId
          ) {
            setCompressionProgress(progress);
          }
        }
      );

      if (
        compressionRequest.current !==
        requestId
      ) {
        return;
      }

      setFile(prepared);
      setPreview(
        URL.createObjectURL(prepared)
      );
    } catch (error) {
      if (
        compressionRequest.current !==
        requestId
      ) {
        return;
      }

      setNotice(
        error instanceof Error
          ? error.message
          : "Could not prepare this image."
      );
    } finally {
      if (
        compressionRequest.current ===
        requestId
      ) {
        setCompressionProgress(null);
      }
    }
  }

  /*
   * Publish post.
   */
  async function publish() {
    if (!file || !handle.trim() || !bid) {
      setNotice(
        "Add a photo, social handle, and bid greater than $1.00."
      );
      return;
    }

    if (
      contentRating === "nsfw" &&
      !nsfwConfirmed
    ) {
      setNotice(
        "Confirm that your NSFW upload is legal, adult-only, and policy-compliant."
      );
      return;
    }

    const bidValue = Number(bid);

    if (
      !/^\d+(?:\.\d{1,2})?$/.test(bid) ||
      !Number.isFinite(bidValue) ||
      bidValue < 1.01
    ) {
      setNotice(
        "Enter a bid of at least $1.01 with no more than two decimal places."
      );
      return;
    }

    setPublishing(true);
    setNotice("");

    try {
      /*
       * Get signed upload URL.
       */
      const uploadResponse = await fetch(
        "/api/uploads",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contentType: file.type,
            size: file.size,
          }),
        }
      );

      const upload =
        await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(upload.error);
      }

      /*
       * Upload compressed image.
       */
      const storageResponse = await fetch(
        upload.uploadUrl,
        {
          method: "PUT",
          headers: {
            "Content-Type": file.type,
          },
          body: file,
        }
      );

      if (!storageResponse.ok) {
        throw new Error(
          "Image upload failed. Check the S3 bucket CORS policy."
        );
      }

      /*
       * Create Dodo checkout.
       */
      const checkoutResponse =
        await fetch(
          "/api/payments/create-checkout",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              handle,
              socialUrl,
              caption,
              category: uploadCategory,
              bid,
              uploadToken:
                upload.uploadToken,
              contentRating,
              nsfwConfirmed,
            }),
          }
        );

      const checkout =
        (await checkoutResponse.json()) as {
          checkoutUrl?: string;
          error?: string;
        };

      if (
        !checkoutResponse.ok ||
        !checkout.checkoutUrl
      ) {
        throw new Error(
          checkout.error ||
            "Could not start secure checkout."
        );
      }

      window.location.assign(
        checkout.checkoutUrl
      );
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not publish post."
      );
    } finally {
      setPublishing(false);
    }
  }

  /*
   * When used as a modal, don't render anything
   * while closed.
   */
  if (!open) {
    return null;
  }

  const isModal = Boolean(onClose);

  return (
    <div
      className={
        isModal
          ? "fixed inset-0 z-[60] flex items-center justify-center bg-zinc-950/55 p-2 backdrop-blur-md sm:p-5"
          : "relative w-full"
      }
      role={isModal ? "dialog" : undefined}
      aria-modal={isModal ? true : undefined}
      aria-labelledby={
        isModal
          ? "creator-studio-title"
          : undefined
      }
      onMouseDown={(event) => {
        if (
          isModal &&
          event.target === event.currentTarget
        ) {
          onClose?.();
        }
      }}
    >
      <div
        className={
          isModal
            ? "relative flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-[1.5rem] border border-white/60 bg-white shadow-2xl dark:border-white/10 dark:bg-zinc-950 sm:max-h-[92vh] sm:rounded-[2rem]"
            : "relative w-full overflow-hidden rounded-[1.5rem] border border-zinc-200/80 bg-white/85 p-4 shadow-sm backdrop-blur-xl sm:rounded-[2rem] sm:p-7 md:p-10 dark:border-white/10 dark:bg-white/[0.035]"
        }
      >
        {/* Modal header */}
        {isModal && (
          <div className="flex shrink-0 items-center justify-between border-b border-zinc-200/70 px-4 py-4 dark:border-white/10 sm:px-7 sm:py-5">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-fuchsia-500 text-xs text-white">
                ✦
              </span>

              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.22em] text-fuchsia-500">
                  Creator studio
                </p>

                <p className="text-xs font-bold text-zinc-900 dark:text-white">
                  Publish your moment
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-lg text-zinc-400 transition hover:border-fuchsia-400 hover:bg-fuchsia-50 hover:text-fuchsia-500 dark:border-white/10 dark:hover:bg-fuchsia-500/10"
              aria-label="Close creator studio"
            >
              ×
            </button>
          </div>
        )}

        {/* Scrollable content */}
        <div
          className={
            isModal
              ? "relative min-h-0 flex-1 overflow-y-auto"
              : "relative"
          }
        >
          {/* Studio glow */}
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-fuchsia-400/10 blur-[100px]" />

          <div
            className={
              isModal
                ? "relative p-4 sm:p-7 md:p-10"
                : "relative"
            }
          >
            {/* Heading */}
            {!isModal && (
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-fuchsia-500 text-xs text-white">
                      ✦
                    </span>

                    <p className="text-[10px] font-black uppercase tracking-[0.22em] text-fuchsia-500">
                      Creator studio
                    </p>
                  </div>

                  <h2
                    id="creator-studio-title"
                    className="text-[2rem] font-black leading-none tracking-[-0.05em] sm:text-4xl"
                  >
                    Claim your spotlight.
                  </h2>

                  <p className="mt-3 max-w-md text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                    Publish a moment. Set your bid.
                    Let the gallery decide how high
                    you climb.
                  </p>
                </div>
              </div>
            )}

            {isModal && (
              <div className="mb-6">
                <h2
                  id="creator-studio-title"
                  className="text-2xl font-black tracking-[-0.04em] sm:text-3xl"
                >
                  Claim your spotlight.
                </h2>

                <p className="mt-2 max-w-lg text-xs leading-5 text-zinc-500 sm:text-sm sm:leading-6 dark:text-zinc-400">
                  Publish a moment. Set your bid.
                  Let the gallery decide how high
                  you climb.
                </p>
              </div>
            )}

            {/* FORM */}
            <div className="mt-6 grid min-w-0 gap-5 sm:mt-8 sm:gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)]">
              {/* IMAGE UPLOAD */}
              <div>
                <label className="mb-3 block text-xs font-bold">
                  Your visual
                </label>

                <label
                  htmlFor="creator-studio-image-upload"
                  className="group relative flex aspect-[4/3] min-h-[210px] w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 transition hover:border-fuchsia-400 active:scale-[0.995] sm:min-h-0 sm:rounded-3xl dark:border-white/15 dark:bg-white/[0.02]"
                >
                  {preview ? (
                    <>
                      <img
                        src={preview}
                        alt="Upload preview"
                        className="absolute inset-0 h-full w-full object-contain bg-zinc-100 p-1 transition duration-500 group-hover:scale-[1.02] sm:object-cover sm:p-0 dark:bg-zinc-950"
                      />

                      <div className="absolute inset-0 flex items-center justify-center bg-black/10 transition sm:bg-black/0 sm:group-hover:bg-black/30">
                        <span className="rounded-full bg-white/95 px-4 py-2.5 text-[11px] font-bold text-zinc-900 shadow-xl transition sm:px-5 sm:py-3 sm:text-xs sm:opacity-0 sm:group-hover:opacity-100">
                          Change image
                        </span>
                      </div>
                    </>
                  ) : (
                    <div className="w-full px-4 text-center sm:px-6">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500/10 to-cyan-500/10 text-xl transition group-hover:scale-110 sm:h-16 sm:w-16 sm:text-2xl">
                        ⌁
                      </div>

                      <p className="mt-4 text-sm font-bold sm:mt-5">
                        Drop your moment here
                      </p>

                      <p className="mt-2 text-[11px] leading-5 text-zinc-400 sm:text-xs">
                        PNG, JPG or WEBP
                      </p>

                      <p className="mt-3 text-[9px] font-medium uppercase tracking-[0.16em] text-fuchsia-500 sm:mt-4 sm:text-[10px] sm:tracking-widest">
                        Browse files ↗
                      </p>
                    </div>
                  )}
                </label>

                <input
                  id="creator-studio-image-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(event) => {
                    void selectImage(event);
                  }}
                  className="hidden"
                />

                <p className="mt-3 text-[10px] leading-5 text-zinc-400">
                  Recommended: a high-quality image
                  that represents you.
                </p>

                <p className="mt-2 text-[10px] leading-5 text-zinc-500">
                  By uploading, you agree to our{" "}
                  <Link
                    href="/terms"
                    className="underline hover:text-fuchsia-500"
                  >
                    Terms
                  </Link>
                  ,{" "}
                  <Link
                    href="/content-policy"
                    className="underline hover:text-fuchsia-500"
                  >
                    Content Policy
                  </Link>
                  ,{" "}
                  <Link
                    href="/community-guidelines"
                    className="underline hover:text-fuchsia-500"
                  >
                    Community Guidelines
                  </Link>
                  , and{" "}
                  <Link
                    href="/privacy"
                    className="underline hover:text-fuchsia-500"
                  >
                    Privacy Policy
                  </Link>
                  .
                </p>

                {compressionProgress !== null && (
                  <div
                    className="mt-4 rounded-xl border border-fuchsia-100/80 bg-fuchsia-50/50 p-3 dark:border-fuchsia-500/10 dark:bg-fuchsia-500/[0.04]"
                    aria-live="polite"
                  >
                    <div className="mb-2 flex items-center justify-between gap-3 text-[9px] font-bold uppercase tracking-[0.12em] text-fuchsia-500 sm:text-[10px] sm:tracking-widest">
                      <span>
                        Optimizing image
                      </span>

                      <span>
                        {Math.round(
                          compressionProgress
                        )}
                        %
                      </span>
                    </div>

                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
                      <div
                        className="h-full rounded-full bg-fuchsia-500 transition-[width] duration-150"
                        style={{
                          width: `${compressionProgress}%`,
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* DETAILS */}
              <div className="flex min-w-0 flex-col gap-5">
                {/* HANDLE */}
                <div>
                  <label className="mb-2 block text-xs font-bold">
                    Social handle
                  </label>

                  <div className="flex min-w-0 items-center rounded-2xl border border-zinc-200 bg-white px-3 transition focus-within:border-fuchsia-400 sm:px-4 dark:border-white/10 dark:bg-white/[0.025]">
                    <span className="text-sm text-zinc-400">
                      @
                    </span>

                    <input
                      value={handle}
                      onChange={(e) =>
                        setHandle(e.target.value)
                      }
                      placeholder="yourhandle"
                      className="min-w-0 w-full bg-transparent px-2 py-3.5 text-sm outline-none placeholder:text-zinc-400 sm:py-4"
                    />
                  </div>

                  <input
                    value={socialUrl}
                    onChange={(event) =>
                      setSocialUrl(
                        event.target.value
                      )
                    }
                    type="url"
                    placeholder="https://social.example/yourhandle"
                    className="mt-2 w-full min-w-0 max-w-full rounded-2xl border border-zinc-200 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-fuchsia-400 sm:px-4 dark:border-white/10 dark:bg-white/[0.025]"
                    aria-label="Social media profile link"
                  />
                </div>

                {/* CAPTION */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-bold">
                      Caption{" "}
                      <span className="font-normal text-zinc-400">
                        (optional)
                      </span>
                    </label>

                    <span className="text-[10px] text-zinc-400">
                      {caption.length}/500
                    </span>
                  </div>

                  <textarea
                    value={caption}
                    onChange={(e) =>
                      setCaption(e.target.value)
                    }
                    maxLength={500}
                    rows={4}
                    placeholder="What's on your mind?"
                    className="w-full resize-none rounded-2xl border border-zinc-200 bg-white p-3.5 text-sm leading-6 outline-none transition placeholder:text-zinc-400 focus:border-fuchsia-400 sm:p-4 dark:border-white/10 dark:bg-white/[0.025]"
                  />
                </div>

                {/* CATEGORY */}
                <div>
                  <label className="mb-2 block text-xs font-bold">
                    Category
                  </label>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setUploadCategory(cat)
                        }
                        className={`min-w-0 rounded-xl border px-2 py-2.5 text-center text-[10px] font-bold leading-tight transition sm:px-3 sm:py-2.5 sm:text-xs ${
                          uploadCategory === cat
                            ? "border-fuchsia-500 bg-fuchsia-50 text-fuchsia-600 shadow-sm dark:bg-fuchsia-500/10 dark:text-fuchsia-300"
                            : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 dark:border-white/10 dark:bg-white/[0.025] dark:text-zinc-400 dark:hover:text-white"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* BID */}
                <div>
                  <label className="mb-2 block text-xs font-bold">
                    Your opening bid
                  </label>

                  <div className="flex min-w-0 items-center rounded-2xl border border-zinc-200 bg-white px-3 transition focus-within:border-fuchsia-400 sm:px-4 dark:border-white/10 dark:bg-white/[0.025]">
                    <span className="text-lg font-bold text-zinc-400">
                      $
                    </span>

                    <input
                      type="number"
                      min="1.01"
                      step="0.01"
                      value={bid}
                      onChange={(e) =>
                        setBid(e.target.value)
                      }
                      className="min-w-0 w-full bg-transparent px-2 py-3.5 text-lg font-black outline-none sm:px-3 sm:py-4"
                      aria-label="Bid amount"
                    />

                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                      USD
                    </span>
                  </div>

                  <p className="mt-2 text-[10px] text-zinc-400">
                    Minimum bid $1.01. Higher bids
                    receive higher positions in the
                    gallery.
                  </p>

                  <p className="mt-2 inline-flex rounded-full bg-fuchsia-50 px-3 py-1.5 text-xs font-bold text-fuchsia-600 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
                    {rankLoading
                      ? "Calculating expected rank…"
                      : expectedRank
                        ? `Expected rank: #${expectedRank}`
                        : "Enter a valid bid to estimate rank."}
                  </p>
                </div>

                {/* CONTENT RATING */}
                <fieldset>
                  <legend className="mb-2 block text-xs font-bold">
                    Content rating
                  </legend>

                  <div className="grid grid-cols-2 gap-2">
                    {(
                      ["general", "nsfw"] as const
                    ).map((rating) => (
                      <label
                        key={rating}
                        className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-xs font-bold ${
                          contentRating === rating
                            ? "border-fuchsia-400 bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/10 dark:text-fuchsia-300"
                            : "border-zinc-200 dark:border-white/10"
                        }`}
                      >
                        <input
                          type="radio"
                          name="content-rating"
                          value={rating}
                          checked={
                            contentRating === rating
                          }
                          onChange={() => {
                            setContentRating(
                              rating
                            );

                            if (
                              rating ===
                              "general"
                            ) {
                              setNsfwConfirmed(
                                false
                              );
                            }
                          }}
                          className="sr-only"
                        />

                        {rating === "general"
                          ? "General"
                          : "NSFW / 18+"}
                      </label>
                    ))}
                  </div>

                  {contentRating === "nsfw" && (
                    <label className="mt-3 flex gap-2 text-xs leading-5 text-zinc-500">
                      <input
                        type="checkbox"
                        checked={nsfwConfirmed}
                        onChange={(event) =>
                          setNsfwConfirmed(
                            event.target.checked
                          )
                        }
                        className="mt-1"
                      />

                      I confirm this content is
                      legal, intended for adults,
                      and complies with Photobid
                      policies.
                    </label>
                  )}
                </fieldset>

                {/* PUBLISH */}
                <button
                  type="button"
                  onClick={publish}
                  disabled={
                    publishing ||
                    compressionProgress !==
                      null ||
                    (contentRating === "nsfw" &&
                      !nsfwConfirmed)
                  }
                  className="group mt-auto flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-950 px-4 py-3.5 text-xs font-bold text-white shadow-xl shadow-zinc-950/10 transition hover:-translate-y-0.5 hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-60 sm:gap-3 sm:py-4 sm:text-sm dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  {publishing ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white dark:border-zinc-900/30 dark:border-t-zinc-900" />

                      Uploading your moment...
                    </>
                  ) : (
                    <>
                      Publish to the spotlight

                      <span className="transition group-hover:translate-x-1">
                        ↗
                      </span>
                    </>
                  )}
                </button>

                <p className="mt-2 text-center text-[11px] leading-relaxed text-zinc-400">
                  By publishing, you agree to our{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="font-semibold text-zinc-600 underline hover:text-fuchsia-500 dark:text-zinc-300"
                  >
                    Terms
                  </Link>{" "}
                  &{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="font-semibold text-zinc-600 underline hover:text-fuchsia-500 dark:text-zinc-300"
                  >
                    Privacy
                  </Link>
                  . All bids & boosts are
                  immediate, final, and
                  non-refundable.
                </p>
              </div>
            </div>

            {/* NOTICE */}
            {notice && (
              <div className="mt-6 rounded-2xl border border-fuchsia-200 bg-fuchsia-50 px-4 py-3 text-sm text-fuchsia-700 dark:border-fuchsia-500/20 dark:bg-fuchsia-500/5 dark:text-fuchsia-300">
                {notice}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}