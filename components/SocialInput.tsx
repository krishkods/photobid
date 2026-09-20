"use client";

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import ReportPostButton from "@/components/ReportPostButton";
import PostOwnerActions from "@/components/PostOwnerActions";
import DiscoverySidebar from "@/components/DiscoverySidebar";
import { compressImage } from "@/lib/image-compression";
import AgeGatedImage from "@/components/AgeGatedImage";

type Post = {
  id: string;
  handle: string;
  socialUrl: string;
  profileClickCount: number;
  caption: string;
  imageUrl: string;
  contentRating: "general" | "nsfw";
  bid: number;
  createdAt: string;
  isOwner: boolean;
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const POSTS_PER_PAGE = 60;

export default function SocialInput() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState<Post[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [handle, setHandle] = useState("");
  const [socialUrl, setSocialUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [contentRating, setContentRating] = useState<"general" | "nsfw">("general");
  const [nsfwConfirmed, setNsfwConfirmed] = useState(false);
  const [bid, setBid] = useState("5");
  const [expectedRank, setExpectedRank] = useState<number | null>(null);
  const [rankLoading, setRankLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState<number | null>(null);
  const compressionRequest = useRef(0);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `/api/posts?page=${page}&q=${encodeURIComponent(query)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setPosts(data.posts);
      setTotal(data.total);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not load posts."
      );
    } finally {
      setLoading(false);
    }
  }, [page, query]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => setAuthenticated(response.ok))
      .catch(() => setAuthenticated(false));
  }, []);

  useEffect(() => {
    const bidValue = Number(bid);
    if (!bid || !Number.isFinite(bidValue) || bidValue < 0 || !Number.isInteger(bidValue)) {
      window.setTimeout(() => {
        setExpectedRank(null);
        setRankLoading(false);
      }, 0);
      return;
    }
    const timer = window.setTimeout(() => {
      setRankLoading(true);
      fetch(`/api/posts/rank?bid=${encodeURIComponent(bid)}`)
        .then(async (response) => response.ok ? response.json() : null)
        .then((data) => setExpectedRank(typeof data?.rank === "number" ? data.rank : null))
        .catch(() => setExpectedRank(null))
        .finally(() => setRankLoading(false));
    }, 200);
    return () => window.clearTimeout(timer);
  }, [bid]);

  async function selectImage(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const requestId = compressionRequest.current + 1;
    compressionRequest.current = requestId;
    const selected = event.target.files?.[0] ?? null;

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
          if (compressionRequest.current === requestId) {
            setCompressionProgress(progress);
          }
        },
      );
      if (compressionRequest.current !== requestId) return;
      setFile(prepared);
      setPreview(URL.createObjectURL(prepared));
    } catch (error) {
      if (compressionRequest.current !== requestId) return;
      setNotice(
        error instanceof Error
          ? error.message
          : "Could not prepare this image."
      );
    } finally {
      if (compressionRequest.current === requestId) {
        setCompressionProgress(null);
      }
    }
  }

  async function publish() {
    if (authenticated !== true) {
      setShowAuthPrompt(true);
      return;
    }
    if (
      !file ||
      !handle.trim() ||
      !bid
    ) {
      setNotice(
        "Add a photo, social handle, and whole-dollar bid."
      );
      return;
    }
    if (contentRating === "nsfw" && !nsfwConfirmed) {
      setNotice("Confirm that your NSFW upload is legal, adult-only, and policy-compliant.");
      return;
    }

    const bidValue = Number(bid);

    if (
      !Number.isFinite(bidValue) ||
      bidValue < 0 ||
      !Number.isInteger(bidValue)
    ) {
      setNotice("Enter a whole-dollar bid amount.");
      return;
    }

    setPublishing(true);
    setNotice("");

    try {
      const uploadResponse = await fetch("/api/uploads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contentType: file.type,
          size: file.size,
        }),
      });

      const upload = await uploadResponse.json();

      if (!uploadResponse.ok) {
        throw new Error(upload.error);
      }

      const s3Response = await fetch(
        upload.uploadUrl,
        {
          method: "PUT",
          headers: {
            "Content-Type": file.type,
          },
          body: file,
        }
      );

      if (!s3Response.ok) {
        throw new Error(
          "Image upload failed. Check the S3 bucket CORS policy."
        );
      }

      const postResponse = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          handle,
          socialUrl,
          caption,
          bid: bidValue,
          uploadToken: upload.uploadToken,
          contentRating,
          nsfwConfirmed,
        }),
      });

      const postResponseText = await postResponse.text();
      let post: { error?: string } = {};
      try { post = JSON.parse(postResponseText) as { error?: string }; } catch {}
      if (!postResponse.ok) throw new Error(post.error || `Post creation failed (${postResponse.status}).`);

      if (preview) {
        URL.revokeObjectURL(preview);
      }

      setFile(null);
      setPreview(null);
      setHandle("");
      setSocialUrl("");
      setCaption("");
      setContentRating("general");
      setNsfwConfirmed(false);
      setBid("5");
      window.dispatchEvent(new Event("posts:changed"));

      setNotice(
        "Posted successfully! Your rank is based on your bid."
      );

      setPage(1);
      setQuery("");
      setSearch("");

      await load();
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

  const pageCount = Math.max(
    1,
    Math.ceil(total / POSTS_PER_PAGE)
  );

  return (
    <section className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-24 lg:px-10">

      {/* Ambient Section Glow */}

      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-fuchsia-400/10 blur-[130px] dark:bg-fuchsia-700/10" />

      {/* Search */}

      <div className="relative mb-16">

        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">

          {/* <div>
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-fuchsia-500">
              Explore the internet
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-[-0.04em] sm:text-4xl">
              Find your people.
            </h2>

            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Discover what the world is sharing.
            </p>
          </div> */}

          <span className="text-xs font-medium text-zinc-400">
            {total} active posts
          </span>

        </div>

        <form
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault();
            setPage(1);
            setQuery(search.replace(/^@/, ""));
          }}
          className="group flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white/80 p-2 shadow-sm backdrop-blur-xl transition focus-within:border-fuchsia-400 focus-within:shadow-lg focus-within:shadow-fuchsia-500/5 dark:border-white/10 dark:bg-white/[0.04]"
        >

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-lg text-zinc-500 dark:bg-white/[0.06] dark:text-zinc-300">
            ⌕
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by @handle..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-zinc-400"
          />

          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setQuery("");
                setPage(1);
              }}
              className="px-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            >
              ×
            </button>
          )}

          <button
            type="submit"
            className="rounded-xl bg-zinc-950 px-5 py-3 text-xs font-bold text-white transition hover:bg-fuchsia-500 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            Search
          </button>

        </form>

        {query && (
          <p className="mt-3 text-xs text-zinc-400">
            Showing results for{" "}
            <span className="font-semibold text-fuchsia-500">
              @{query}
            </span>
          </p>
        )}

      </div>

      {/* Gallery + Leaderboard */}

      <div
        id="gallery"
        className="grid gap-10 lg:grid-cols-[1fr_260px]"
      >

        {/* Gallery */}

        <div>

          <div className="mb-6 flex items-end justify-between">

            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-fuchsia-500">
                Live rankings
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                The spotlight
              </h2>
            </div>

            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Updated live
            </div>

          </div>

          {loading ? (

            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-36 animate-pulse rounded-3xl bg-zinc-200/60 dark:bg-white/[0.05]"
                />
              ))}
            </div>

          ) : posts.length > 0 ? (

            <div className="space-y-4">

              {posts.map((post, index) => (

                <article
                  key={post.id}
                  className="group relative flex gap-4 overflow-hidden rounded-3xl border border-zinc-200/70 bg-white/75 p-3 shadow-sm backdrop-blur-xl transition duration-300 hover:-translate-y-0.5 hover:border-fuchsia-300 hover:shadow-xl hover:shadow-fuchsia-500/5 dark:border-white/[0.08] dark:bg-white/[0.035] dark:hover:border-fuchsia-500/30 sm:gap-5 sm:p-4"
                >

                  {/* Rank */}

                  <div className="flex w-7 shrink-0 flex-col items-center pt-3">

                    <span className="text-[10px] font-bold text-zinc-400">
                      RANK
                    </span>

                    <span className="mt-2 text-lg font-black tracking-tight text-fuchsia-500">
                      #{(page - 1) * POSTS_PER_PAGE + index + 1}
                    </span>

                    <div className="mt-3 h-px w-4 bg-zinc-200 dark:bg-white/10" />

                    <span className="mt-3 text-xs text-zinc-400">
                      ↗
                    </span>

                  </div>

                  {/* Image */}

                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-zinc-100 sm:h-36 sm:w-44">

                    <AgeGatedImage postId={post.id} imageUrl={post.imageUrl} contentRating={post.contentRating} alt={`Post by @${post.handle}`} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />

                  </div>

                  {/* Content */}

                  <div className="min-w-0 flex-1 py-1">

                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-sm font-black">@{post.handle}</span>
                        {post.socialUrl && <a href={post.socialUrl} target="_blank" rel="noreferrer" onClick={() => { void fetch(`/api/posts/${post.id}/profile-click`, { method: "POST", keepalive: true }); }} className="shrink-0 text-xs font-semibold text-fuchsia-500 hover:underline" aria-label={`Visit @${post.handle} social profile`}>↗ {post.profileClickCount}</a>}
                      </div>

                      <span className="shrink-0 rounded-full bg-fuchsia-50 px-3 py-1 text-[10px] font-black text-fuchsia-600 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
                        {money.format(post.bid)} BID
                      </span>

                    </div>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                      {post.caption}
                    </p>

                    {post.isOwner ? <PostOwnerActions post={post} onChanged={load} allowDelete={false} /> : <ReportPostButton postId={post.id} />}

                  </div>

                </article>

              ))}

            </div>

          ) : (

            <div className="rounded-3xl border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-white/15">

              <div className="text-4xl">✦</div>

              <h3 className="mt-4 font-bold">
                Nothing here yet.
              </h3>

              <p className="mt-2 text-sm text-zinc-500">
                Be the first to claim the spotlight.
              </p>

            </div>

          )}

          {/* Pagination */}

          <div className="mt-6 flex items-center justify-between border-t border-zinc-200/70 pt-5 dark:border-white/10">

            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold transition hover:border-fuchsia-400 disabled:opacity-30 dark:border-white/10"
            >
              ← Previous
            </button>

            <span className="text-xs text-zinc-400">
              {page} / {pageCount}
            </span>

            <button
              onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
              disabled={page === pageCount || loading}
              className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold transition hover:border-fuchsia-400 disabled:opacity-30 dark:border-white/10"
            >
              Next →
            </button>

          </div>

        </div>

        <DiscoverySidebar />

      </div>

      {/* Create Post Studio */}

      <div
        id="create"
        className="relative mt-24 overflow-hidden rounded-[2rem] border border-zinc-200/80 bg-white/80 p-6 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.035] sm:p-10"
      >

        {/* Studio Glow */}

        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-fuchsia-400/10 blur-[100px]" />

        <div className="relative">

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

              <h2 className="text-3xl font-black tracking-[-0.04em] sm:text-4xl">
                Claim your spotlight.
              </h2>

              <p className="mt-3 max-w-md text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                Publish a moment. Set your bid.
                Let the gallery decide how high you climb.
              </p>

            </div>

          </div>

          {/* Form */}

          <div className="mt-10 grid gap-8 lg:grid-cols-[0.8fr_1fr]">

            {/* Image Upload */}

            <div>

              <label className="mb-3 block text-xs font-bold">
                Your visual
              </label>

              <label
                htmlFor="image-upload"
                className="group relative flex aspect-[4/3] cursor-pointer items-center justify-center overflow-hidden rounded-3xl border border-dashed border-zinc-300 bg-zinc-50 transition hover:border-fuchsia-400 dark:border-white/15 dark:bg-white/[0.02]"
              >

                {preview ? (

                  <>
                    <img
                      src={preview}
                      alt="Upload preview"
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/30">

                      <span className="rounded-full bg-white/90 px-5 py-3 text-xs font-bold text-zinc-900 opacity-0 shadow-xl transition group-hover:opacity-100">
                        Change image
                      </span>

                    </div>
                  </>

                ) : (

                  <div className="px-6 text-center">

                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500/10 to-cyan-500/10 text-2xl transition group-hover:scale-110">
                      ⌁
                    </div>

                    <p className="mt-5 text-sm font-bold">
                      Drop your moment here
                    </p>

                    <p className="mt-2 text-xs text-zinc-400">
                      PNG, JPG or WEBP
                    </p>

                    <p className="mt-4 text-[10px] font-medium uppercase tracking-widest text-fuchsia-500">
                      Browse files ↗
                    </p>

                  </div>

                )}

              </label>

              <input
                id="image-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(event) => { void selectImage(event); }}
                className="hidden"
              />

              <p className="mt-3 text-[10px] leading-5 text-zinc-400">
                Recommended: a high-quality image that represents you.
              </p>
              <p className="mt-2 text-[10px] leading-5 text-zinc-500">
                By uploading, you agree to our <Link href="/terms" className="underline hover:text-fuchsia-500">Terms</Link>, <Link href="/content-policy" className="underline hover:text-fuchsia-500">Content Policy</Link>, <Link href="/community-guidelines" className="underline hover:text-fuchsia-500">Community Guidelines</Link>, and <Link href="/privacy" className="underline hover:text-fuchsia-500">Privacy Policy</Link>.
              </p>

              {compressionProgress !== null && (
                <div className="mt-4" aria-live="polite">
                  <div className="mb-2 flex justify-between text-[10px] font-bold uppercase tracking-widest text-fuchsia-500">
                    <span>Optimizing image</span>
                    <span>{Math.round(compressionProgress)}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-fuchsia-500 transition-[width] duration-150"
                      style={{ width: `${compressionProgress}%` }}
                    />
                  </div>
                </div>
              )}

            </div>

            {/* Details */}

            <div className="flex flex-col gap-5">

              {/* Handle */}

              <div>

                <label className="mb-2 block text-xs font-bold">
                  Social handle
                </label>

                <div className="flex items-center rounded-2xl border border-zinc-200 bg-white px-4 transition focus-within:border-fuchsia-400 dark:border-white/10 dark:bg-white/[0.025]">

                  <span className="text-sm text-zinc-400">
                    @
                  </span>

                  <input
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="yourhandle"
                    className="w-full bg-transparent px-2 py-4 text-sm outline-none placeholder:text-zinc-400"
                  />

                </div>

                <input value={socialUrl} onChange={(event) => setSocialUrl(event.target.value)} type="url" placeholder="https://social.example/yourhandle" className="mt-2 w-full rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-zinc-400 focus:border-fuchsia-400 dark:border-white/10 dark:bg-white/[0.025]" aria-label="Social media profile link" />

              </div>

              {/* Caption */}

              <div>

                <div className="mb-2 flex items-center justify-between">

                  <label className="text-xs font-bold">
                    Caption <span className="font-normal text-zinc-400">(optional)</span>
                  </label>

                  <span className="text-[10px] text-zinc-400">
                    {caption.length}/500
                  </span>

                </div>

                <textarea
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={500}
                  rows={4}
                  placeholder="What's on your mind?"
                  className="w-full resize-none rounded-2xl border border-zinc-200 bg-white p-4 text-sm leading-6 outline-none transition placeholder:text-zinc-400 focus:border-fuchsia-400 dark:border-white/10 dark:bg-white/[0.025]"
                />

              </div>

              {/* Bid */}

              <div>

                <label className="mb-2 block text-xs font-bold">
                  Your opening bid
                </label>

                <div className="flex items-center rounded-2xl border border-zinc-200 bg-white px-4 transition focus-within:border-fuchsia-400 dark:border-white/10 dark:bg-white/[0.025]">

                  <span className="text-lg font-bold text-zinc-400">
                    $
                  </span>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={bid}
                    onChange={(e) => setBid(e.target.value)}
                    className="w-full bg-transparent px-3 py-4 text-lg font-black outline-none"
                    aria-label="Bid amount"
                  />

                  <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                    USD
                  </span>

                </div>

                <p className="mt-2 text-[10px] text-zinc-400">
                  Whole-dollar bids only. Higher bids receive higher positions in the gallery.
                </p>

                <p className="mt-2 inline-flex rounded-full bg-fuchsia-50 px-3 py-1.5 text-xs font-bold text-fuchsia-600 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
                  {rankLoading ? "Calculating expected rank…" : expectedRank ? `Expected rank: #${expectedRank}` : "Enter a valid bid to estimate rank."}
                </p>

              </div>

              <fieldset>
                <legend className="mb-2 block text-xs font-bold">Content rating</legend>
                <div className="grid grid-cols-2 gap-2">
                  {(["general", "nsfw"] as const).map((rating) => (
                    <label key={rating} className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-xs font-bold ${contentRating === rating ? "border-fuchsia-400 bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/10 dark:text-fuchsia-300" : "border-zinc-200 dark:border-white/10"}`}>
                      <input type="radio" name="content-rating" value={rating} checked={contentRating === rating} onChange={() => { setContentRating(rating); if (rating === "general") setNsfwConfirmed(false); }} className="sr-only" />
                      {rating === "general" ? "General" : "NSFW / 18+"}
                    </label>
                  ))}
                </div>
                {contentRating === "nsfw" && (
                  <label className="mt-3 flex gap-2 text-xs leading-5 text-zinc-500">
                    <input type="checkbox" checked={nsfwConfirmed} onChange={(event) => setNsfwConfirmed(event.target.checked)} className="mt-1" />
                    I confirm this content is legal, intended for adults, and complies with Photobid policies.
                  </label>
                )}
              </fieldset>

              {/* Publish */}

              <button
                onClick={publish}
                disabled={publishing || compressionProgress !== null || (contentRating === "nsfw" && !nsfwConfirmed)}
                className="group mt-auto flex items-center justify-center gap-3 rounded-2xl bg-zinc-950 py-4 text-sm font-bold text-white shadow-xl shadow-zinc-950/10 transition hover:-translate-y-0.5 hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >

                {publishing ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white dark:border-zinc-900/30 dark:border-t-zinc-900" />
                    {compressionProgress !== null
                      ? "Preparing your image..."
                      : "Uploading your moment..."}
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

            </div>

          </div>

          {/* Notice */}

          {notice && (
            <div className="mt-6 rounded-2xl border border-fuchsia-200 bg-fuchsia-50 px-4 py-3 text-sm text-fuchsia-700 dark:border-fuchsia-500/20 dark:bg-fuchsia-500/5 dark:text-fuchsia-300">
              {notice}
            </div>
          )}

        </div>

      </div>

      {showAuthPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 px-5 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="auth-prompt-title">
          <div className="w-full max-w-md rounded-[2rem] border border-white/60 bg-white p-7 shadow-2xl dark:border-white/10 dark:bg-zinc-900 sm:p-8">
            <button type="button" onClick={() => setShowAuthPrompt(false)} className="float-right -mr-1 -mt-1 h-8 w-8 rounded-full text-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-white/10 dark:hover:text-white" aria-label="Close">×</button>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-500">Almost there</p>
            <h2 id="auth-prompt-title" className="mt-3 text-3xl font-black tracking-[-0.05em]">Sign in to publish</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-500 dark:text-zinc-400">Create an account or log in to publish your post. We’ll bring you straight back to this form afterwards.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup?next=%2F%23create" className="flex-1 rounded-full bg-zinc-950 px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-fuchsia-500 dark:bg-white dark:text-zinc-950">Create account</Link>
              <Link href="/login?next=%2F%23create" className="flex-1 rounded-full border border-zinc-200 px-5 py-3 text-center text-sm font-bold transition hover:border-fuchsia-400 dark:border-white/15">Log in</Link>
            </div>
          </div>
        </div>
      )}

    </section>
  );
}
