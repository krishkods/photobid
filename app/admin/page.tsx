"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type PostPreview = {
  _id?: string;
  id?: string;
  handle?: string;
  caption?: string;
  imageUrl?: string;
  visibility?: string;
  contentRating?: string;
  reviewStatus?: string;
};

type Report = {
  _id: string;
  reason: string;
  description: string;
  status: "pending" | "reviewed" | "dismissed" | "actioned";
  createdAt: string;
  postId?: PostPreview | null;
  reporterId?: { email?: string } | null;
};

const PRESET_REASONS = [
  "Violates community content policy",
  "Copyright infringement",
  "Inappropriate or explicit imagery",
  "Harassment, abuse, or hate speech",
  "Spam, misleading, or deceptive post",
  "Reported content verified as non-compliant",
];

export default function AdminModerationPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Action Modal State
  const [activeReport, setActiveReport] = useState<Report | null>(null);
  const [actionType, setActionType] = useState<"hide" | "dismiss">("hide");
  const [actionReason, setActionReason] = useState("");
  const [processing, setProcessing] = useState(false);

  // Image Zoom Modal
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/reports", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load reports.");
      setReports(data.reports || []);
      setMessage("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not load reports.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  // Filtered reports
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchesStatus =
        filterStatus === "all" ||
        (filterStatus === "pending" && (!r.status || r.status === "pending")) ||
        r.status === filterStatus;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        r.postId?.handle?.toLowerCase().includes(q) ||
        r.reason?.toLowerCase().includes(q) ||
        r.description?.toLowerCase().includes(q) ||
        r.postId?.caption?.toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [reports, filterStatus, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const pending = reports.filter((r) => !r.status || r.status === "pending").length;
    const actioned = reports.filter((r) => r.status === "actioned").length;
    const dismissed = reports.filter((r) => r.status === "dismissed").length;
    return { total: reports.length, pending, actioned, dismissed };
  }, [reports]);

  function openActionModal(report: Report, type: "hide" | "dismiss") {
    setActiveReport(report);
    setActionType(type);
    setActionReason(
      type === "hide"
        ? "Violates community content policy"
        : "Reviewed and dismissed — within guidelines"
    );
  }

  async function handleActionSubmit() {
    if (!activeReport || processing) return;
    if (actionReason.trim().length < 3) {
      setMessage("Please enter at least 3 characters for the internal reason.");
      return;
    }

    setProcessing(true);
    setMessage("");

    try {
      const hidePost = actionType === "hide";
      const status = hidePost ? "actioned" : "dismissed";

      const response = await fetch(`/api/admin/reports/${activeReport._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          hidePost,
          reviewerNote: actionReason.trim(),
          confirmed: true,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Failed to update report.");

      setActiveReport(null);
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Error applying action.");
    } finally {
      setProcessing(false);
    }
  }

  const getReasonColor = (reason: string) => {
    const r = reason.toLowerCase();
    if (r.includes("minor") || r.includes("illegal")) return "bg-red-500/10 text-red-600 border-red-200 dark:border-red-500/20";
    if (r.includes("harass") || r.includes("abuse") || r.includes("intimate")) return "bg-rose-500/10 text-rose-600 border-rose-200 dark:border-rose-500/20";
    if (r.includes("explicit") || r.includes("mislabelled")) return "bg-amber-500/10 text-amber-600 border-amber-200 dark:border-amber-500/20";
    if (r.includes("copyright")) return "bg-blue-500/10 text-blue-600 border-blue-200 dark:border-blue-500/20";
    return "bg-zinc-500/10 text-zinc-600 border-zinc-200 dark:border-zinc-500/20";
  };

  return (
    <div className="space-y-8">
      {/* Title & Stats */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
            Moderation Queue
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Review reported posts, inspect violations, and take action to keep the community safe.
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
          Refresh
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-fuchsia-200 bg-fuchsia-50 p-4 text-xs font-semibold text-fuchsia-800 dark:border-fuchsia-500/20 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
          {message}
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900/60">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Reports</p>
          <p className="mt-1 text-2xl font-black text-zinc-900 dark:text-white">{stats.total}</p>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 shadow-sm dark:border-amber-500/20 dark:bg-amber-500/5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">Needs Review</p>
            {stats.pending > 0 && <span className="h-2 w-2 rounded-full bg-amber-500 animate-ping" />}
          </div>
          <p className="mt-1 text-2xl font-black text-amber-900 dark:text-amber-300">{stats.pending}</p>
        </div>

        <div className="rounded-2xl border border-red-200/80 bg-red-50/50 p-4 shadow-sm dark:border-red-500/20 dark:bg-red-500/5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-red-700 dark:text-red-400">Actioned & Hidden</p>
          <p className="mt-1 text-2xl font-black text-red-900 dark:text-red-300">{stats.actioned}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-zinc-900/60">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Dismissed</p>
          <p className="mt-1 text-2xl font-black text-zinc-900 dark:text-white">{stats.dismissed}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: "All" },
            { id: "pending", label: `Pending (${stats.pending})` },
            { id: "actioned", label: "Actioned" },
            { id: "dismissed", label: "Dismissed" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterStatus(tab.id)}
              className={[
                "rounded-xl px-3 py-1.5 text-xs font-bold transition",
                filterStatus === tab.id
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                  : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:hover:bg-white/5 dark:hover:text-white",
              ].join(" ")}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search handle or reason…"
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

      {/* Reports List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-white/5 dark:bg-white/5" />
          ))}
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 py-16 text-center dark:border-white/10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </div>
          <h3 className="mt-4 text-base font-bold text-zinc-900 dark:text-white">Queue is all clear</h3>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            {filterStatus === "all" ? "No reports have been submitted." : `No reports matching "${filterStatus}".`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => {
            const post = report.postId;
            const isPending = !report.status || report.status === "pending";

            return (
              <article
                key={report._id}
                className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-white/10 dark:bg-zinc-900/60"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  {/* Thumbnail / Image preview */}
                  {post?.imageUrl ? (
                    <div
                      onClick={() => post.imageUrl && setZoomImage(post.imageUrl)}
                      className="group relative h-24 w-24 shrink-0 cursor-zoom-in overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-white/10 dark:bg-zinc-800"
                    >
                      <Image
                        src={post.imageUrl}
                        alt=""
                        fill
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                        <span className="text-[10px] font-bold text-white">Zoom</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-[10px] font-bold uppercase text-zinc-400 dark:bg-white/5">
                      No Image
                    </div>
                  )}

                  {/* Body Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {post?.handle ? (
                          <Link
                            href={post.id || post._id ? `/post/${post.id || post._id}` : "#"}
                            target="_blank"
                            rel="noreferrer"
                            className="font-black text-zinc-950 hover:text-fuchsia-600 dark:text-white"
                          >
                            @{post.handle}
                          </Link>
                        ) : (
                          <span className="font-bold text-zinc-400">Post Deleted / Unavailable</span>
                        )}

                        {post?.visibility && (
                          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
                            {post.visibility}
                          </span>
                        )}
                        {post?.contentRating && (
                          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                            post.contentRating === "nsfw" ? "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400" : "bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-300"
                          }`}>
                            {post.contentRating}
                          </span>
                        )}
                      </div>

                      {/* Status Badge */}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          isPending
                            ? "bg-amber-100 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"
                            : report.status === "actioned"
                            ? "bg-red-100 text-red-800 dark:bg-red-500/10 dark:text-red-300"
                            : "bg-zinc-100 text-zinc-600 dark:bg-white/10 dark:text-zinc-300"
                        }`}
                      >
                        {report.status || "pending"}
                      </span>
                    </div>

                    {/* Reason Tag */}
                    <div className="mt-2.5 flex items-center gap-2">
                      <span className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${getReasonColor(report.reason)}`}>
                        {report.reason.replace(/_/g, " ")}
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        {new Date(report.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    {/* Reporter Note / Description */}
                    {report.description && (
                      <p className="mt-2 rounded-xl bg-zinc-50 p-2.5 text-xs text-zinc-600 dark:bg-white/[0.03] dark:text-zinc-300">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">Reporter:</span> &quot;{report.description}&quot;
                      </p>
                    )}

                    {/* Post Caption */}
                    {post?.caption && (
                      <p className="mt-2 line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">
                        <span className="font-semibold">Caption:</span> {post.caption}
                      </p>
                    )}

                    {/* Action buttons */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => openActionModal(report, "hide")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-red-700 active:scale-95"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                        Hide Post & Action
                      </button>

                      <button
                        onClick={() => openActionModal(report, "dismiss")}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10"
                      >
                        Dismiss Report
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
      {activeReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black tracking-tight text-zinc-950 dark:text-white">
                {actionType === "hide" ? "Hide Post & Action Report" : "Dismiss Report"}
              </h3>
              <button
                onClick={() => setActiveReport(null)}
                className="rounded-full p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-white/10"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              {actionType === "hide"
                ? "This will hide the post from the public gallery and mark the report as actioned."
                : "This marks the report as dismissed without altering the post."}
            </p>

            {/* Quick Presets */}
            <div className="mt-4">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Quick Reason Presets:
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PRESET_REASONS.map((preset) => (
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

            {/* Reason input */}
            <div className="mt-4">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Internal Note / Reason:
              </label>
              <textarea
                value={actionReason}
                onChange={(e) => setActionReason(e.target.value)}
                rows={3}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-800 outline-none transition focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500/20 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100"
                placeholder="Required: Provide internal context for action log..."
              />
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveReport(null)}
                disabled={processing}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleActionSubmit}
                disabled={processing || actionReason.trim().length < 3}
                className={`rounded-xl px-5 py-2 text-xs font-bold text-white shadow-sm transition active:scale-95 disabled:opacity-50 ${
                  actionType === "hide" ? "bg-red-600 hover:bg-red-700" : "bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950"
                }`}
              >
                {processing ? "Saving…" : actionType === "hide" ? "Confirm & Hide" : "Confirm Dismissal"}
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
