"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Post = {
  _id: string;
  handle: string;
  caption: string;
  imageUrl: string;
  contentRating: "general" | "nsfw" | string;
  visibility: "public" | "hidden" | "under_review" | string;
  reviewStatus: "not_reviewed" | "approved" | "rejected" | "reported" | string;
  reviewReason?: string | null;
  reportCount: number;
  bid: number;
  createdAt: string;
  isReported?: boolean;
};

const POST_ACTIONS = [
  { id: "approve", label: "Approve", color: "bg-emerald-600 hover:bg-emerald-700 text-white" },
  { id: "reject", label: "Reject", color: "bg-red-600 hover:bg-red-700 text-white" },
  { id: "hide", label: "Hide", color: "bg-amber-600 hover:bg-amber-700 text-white" },
  { id: "restore", label: "Restore", color: "bg-blue-600 hover:bg-blue-700 text-white" },
] as const;

type ActionId = (typeof POST_ACTIONS)[number]["id"];

const PRESET_ACTION_REASONS: Record<ActionId, string[]> = {
  approve: [
    "Meets all community and aesthetic guidelines",
    "Verified legitimate creator and clean artwork",
    "Approved following moderation review",
  ],
  reject: [
    "Violates community content standards",
    "Copyright or intellectual property violation",
    "Explicit or inappropriate content not suitable for platform",
  ],
  hide: [
    "Temporarily hidden for review",
    "Multiple user reports pending review",
    "Hidden per safety guidelines",
  ],
  restore: [
    "Reviewed and restored to public spotlight",
    "False report cleared following verification",
  ],
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function AdminPostReview() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // Filters & Search
  const [statusFilter, setStatusFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Action Modal State
  const [targetPost, setTargetPost] = useState<Post | null>(null);
  const [selectedAction, setSelectedAction] = useState<ActionId>("approve");
  const [actionReason, setActionReason] = useState("");
  const [processing, setProcessing] = useState(false);

  // Zoom Image Modal
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/posts", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load posts.");
      setPosts(data.posts || []);
      setMessage("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not load posts.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  // Filtered posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "reported" && (post.reportCount > 0 || post.isReported)) ||
        (statusFilter === "approved" && post.reviewStatus === "approved") ||
        (statusFilter === "under_review" && (post.reviewStatus === "not_reviewed" || post.visibility === "under_review")) ||
        (statusFilter === "hidden" && (post.visibility === "hidden" || post.reviewStatus === "rejected"));

      const matchesRating =
        ratingFilter === "all" || post.contentRating === ratingFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        post.handle?.toLowerCase().includes(q) ||
        post.caption?.toLowerCase().includes(q) ||
        post._id?.toLowerCase().includes(q);

      return matchesStatus && matchesRating && matchesSearch;
    });
  }, [posts, statusFilter, ratingFilter, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const total = posts.length;
    const reported = posts.filter((p) => p.reportCount > 0 || p.isReported).length;
    const approved = posts.filter((p) => p.reviewStatus === "approved").length;
    const hidden = posts.filter((p) => p.visibility === "hidden" || p.reviewStatus === "rejected").length;
    const totalBidValue = posts.reduce((sum, p) => sum + (p.bid || 0), 0);
    return { total, reported, approved, hidden, totalBidValue };
  }, [posts]);

  function openActionDialog(post: Post, action: ActionId) {
    setTargetPost(post);
    setSelectedAction(action);
    const defaults = PRESET_ACTION_REASONS[action];
    setActionReason(defaults?.[0] || `Applying ${action} to post.`);
  }

  async function executeAction() {
    if (!targetPost || processing) return;
    if (actionReason.trim().length < 3) {
      setMessage("Please enter at least 3 characters for the internal reason.");
      return;
    }

    setProcessing(true);
    setMessage("");

    try {
      const response = await fetch(`/api/admin/posts/${targetPost._id}/${selectedAction}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reason: actionReason.trim(),
          confirmed: true,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Action failed.");

      setTargetPost(null);
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not apply action.");
    } finally {
      setProcessing(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Title & Refresh */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
            Post & Content Moderation
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Audit posts, review reported content, adjust visibility, and oversee billboard positions.
          </p>
        </div>

        <button
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-bold text-zinc-700 shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200 dark:hover:bg-white/10"
        >
          <svg
            className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
            <path d="M16 21h5v-5" />
          </svg>
          Refresh Posts
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-fuchsia-200 bg-fuchsia-50 p-4 text-xs font-semibold text-fuchsia-800 dark:border-fuchsia-500/20 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
          {message}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900/60">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Posts</p>
          <p className="mt-1 text-2xl font-black text-zinc-900 dark:text-white">{stats.total}</p>
        </div>

        <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 shadow-sm dark:border-rose-500/20 dark:bg-rose-500/5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">Reported</p>
            {stats.reported > 0 && <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />}
          </div>
          <p className="mt-1 text-2xl font-black text-rose-900 dark:text-rose-300">{stats.reported}</p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 shadow-sm dark:border-emerald-500/20 dark:bg-emerald-500/5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">Approved</p>
          <p className="mt-1 text-2xl font-black text-emerald-900 dark:text-emerald-300">{stats.approved}</p>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 shadow-sm dark:border-amber-500/20 dark:bg-amber-500/5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Hidden / Rejected</p>
          <p className="mt-1 text-2xl font-black text-amber-900 dark:text-amber-300">{stats.hidden}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900/60">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Bid Pool</p>
          <p className="mt-1 text-2xl font-black text-zinc-900 dark:text-white">{money.format(stats.totalBidValue)}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: "All Posts" },
            { id: "reported", label: `Reported (${stats.reported})` },
            { id: "under_review", label: "Under Review" },
            { id: "approved", label: "Approved" },
            { id: "hidden", label: "Hidden" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={[
                "rounded-xl px-3 py-1.5 text-xs font-bold transition",
                statusFilter === tab.id
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-white/5 dark:hover:text-white",
              ].join(" ")}
            >
              {tab.label}
            </button>
          ))}

          <div className="mx-1 hidden h-4 w-px bg-zinc-200 sm:block dark:bg-white/10" />

          {/* Rating filter dropdown */}
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-semibold text-zinc-700 outline-none dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-300"
          >
            <option value="all">All Ratings</option>
            <option value="general">General</option>
            <option value="nsfw">NSFW (18+)</option>
          </select>
        </div>

        <div className="relative min-w-[240px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search creator handle or caption…"
            className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs text-zinc-800 placeholder-zinc-400 outline-none transition focus:border-fuchsia-400 focus:bg-white dark:border-white/10 dark:bg-zinc-800/60 dark:text-zinc-200"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-zinc-600"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Post Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-white/5 dark:bg-white/5" />
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 py-16 text-center dark:border-white/10">
          <p className="text-base font-bold text-zinc-900 dark:text-white">No posts match your filters</p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Try adjusting your status or search terms.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => {
            const isHidden = post.visibility === "hidden" || post.reviewStatus === "rejected";
            const isReported = (post.reportCount ?? 0) > 0 || post.isReported;

            return (
              <article
                key={post._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm transition hover:shadow-md dark:border-white/10 dark:bg-zinc-900/60"
              >
                {/* Image Banner */}
                <div
                  onClick={() => post.imageUrl && setZoomImage(post.imageUrl)}
                  className="group relative aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-zinc-100 dark:bg-zinc-800"
                >
                  <Image
                    src={post.imageUrl}
                    alt={`Post by @${post.handle}`}
                    fill
                    className="object-cover transition duration-300 group-hover:scale-105"
                  />

                  {/* Top Overlay Badges */}
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-black text-white backdrop-blur">
                      {money.format(post.bid)}
                    </span>

                    {post.contentRating === "nsfw" && (
                      <span className="rounded-full bg-rose-600/90 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white backdrop-blur">
                        NSFW
                      </span>
                    )}
                  </div>

                  {/* Report Warning Badge */}
                  {isReported && (
                    <div className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-black text-white shadow-lg animate-bounce">
                      ⚠ {post.reportCount} Report{post.reportCount === 1 ? "" : "s"}
                    </div>
                  )}

                  {/* Status Overlay */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] font-bold text-white">
                    <span className={`rounded-full px-2 py-0.5 backdrop-blur ${
                      isHidden ? "bg-red-950/80 text-red-200" : "bg-emerald-950/80 text-emerald-200"
                    }`}>
                      {post.visibility} • {post.reviewStatus}
                    </span>

                    <span className="rounded-full bg-black/60 px-2 py-0.5 backdrop-blur">
                      Click to zoom
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/post/${post._id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate font-black tracking-tight text-zinc-950 hover:text-fuchsia-600 dark:text-white"
                    >
                      @{post.handle}
                    </Link>

                    <span className="text-[10px] text-zinc-400">
                      {new Date(post.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 min-h-8 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {post.caption || <span className="italic text-zinc-400">No caption provided</span>}
                  </p>

                  {post.reviewReason && (
                    <div className="mt-2 rounded-lg bg-zinc-50 p-2 text-[11px] text-zinc-500 dark:bg-white/[0.03]">
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">Note:</span> {post.reviewReason}
                    </div>
                  )}

                  {/* Action Buttons Toolbar */}
                  <div className="mt-auto pt-4 border-t border-zinc-100 dark:border-white/5">
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => openActionDialog(post, "approve")}
                        className="rounded-xl border border-emerald-200 bg-emerald-50/70 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
                      >
                        ✓ Approve
                      </button>

                      <button
                        type="button"
                        onClick={() => openActionDialog(post, "reject")}
                        className="rounded-xl border border-red-200 bg-red-50/70 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                      >
                        ✕ Reject
                      </button>

                      <button
                        type="button"
                        onClick={() => openActionDialog(post, "hide")}
                        className="rounded-xl border border-amber-200 bg-amber-50/70 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-100 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300"
                      >
                        👁 Hide
                      </button>

                      <button
                        type="button"
                        onClick={() => openActionDialog(post, "restore")}
                        className="rounded-xl border border-blue-200 bg-blue-50/70 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300"
                      >
                        ↺ Restore
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Action Dialog Modal */}
      {targetPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-black tracking-tight text-zinc-950 dark:text-white capitalize">
                  {selectedAction} Post by @{targetPost.handle}
                </h3>
                <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                  Select a reason or enter custom notes for the action audit log.
                </p>
              </div>

              <button
                onClick={() => setTargetPost(null)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            {/* Quick Reason Presets */}
            <div className="mt-4">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Preset Reasons:
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(PRESET_ACTION_REASONS[selectedAction] || []).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setActionReason(preset)}
                    className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-1 text-[11px] font-medium text-zinc-700 transition hover:border-fuchsia-400 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-zinc-300"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Reason Textarea */}
            <div className="mt-4">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Internal Audit Reason:
              </label>
              <textarea
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                rows={3}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-800 outline-none transition focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100"
                placeholder="Required: Provide rationale for this administrative action..."
              />
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setTargetPost(null)}
                disabled={processing}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={executeAction}
                disabled={processing || actionReason.trim().length < 3}
                className={`rounded-xl px-5 py-2 text-xs font-bold text-white shadow-sm transition active:scale-95 disabled:opacity-50 ${
                  selectedAction === "approve"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : selectedAction === "reject"
                    ? "bg-red-600 hover:bg-red-700"
                    : selectedAction === "hide"
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {processing ? "Applying…" : `Confirm ${selectedAction}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Zoom Modal */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div className="relative max-h-[85vh] max-w-[85vw] overflow-hidden rounded-2xl">
            <img
              src={zoomImage}
              alt="Enlarged preview"
              className="max-h-[85vh] max-w-[85vw] object-contain shadow-2xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
