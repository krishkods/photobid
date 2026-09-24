"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

type AdminPayment = {
  id: string;
  status: "pending" | "processing" | "paid" | "failed" | "cancelled" | "expired" | "refunded" | "disputed";
  amountCents: number;
  currency: string;
  provider: string;
  providerPaymentId?: string | null;
  checkoutSessionId?: string | null;
  checkoutUrl?: string;
  createdAt: string;
  processedAt?: string | null;
  failureReason?: string | null;
  invoiceUrl?: string | null;
  invoiceId?: string | null;
  paymentMethod?: string | null;
  cardLastFour?: string | null;
  cardNetwork?: string | null;
  user?: {
    id: string;
    email: string;
    name?: string;
  } | null;
  post?: {
    id: string;
    handle: string;
    caption?: string;
    imageUrl?: string;
    visibility: string;
    status: string;
  } | null;
  receipt?: {
    receiptNumber: string;
    issuedAt: string;
    invoiceUrl?: string | null;
  } | null;
};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Action states
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [refundTarget, setRefundTarget] = useState<AdminPayment | null>(null);
  const [refundReason, setRefundReason] = useState("Requested by customer");
  const [refundProcessing, setRefundProcessing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("pageSize", "15");
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (searchQuery.trim()) params.set("search", searchQuery.trim());

      const res = await fetch(`/api/admin/payments?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not load payments.");

      setPayments(data.payments || []);
      setTotalPages(data.totalPages || 1);
      setMessage("");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not load payments.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, searchQuery]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleSync(paymentId: string) {
    setSyncingId(paymentId);
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}/sync`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to sync payment.");
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Sync error.");
    } finally {
      setSyncingId(null);
    }
  }

  async function handleRefund() {
    if (!refundTarget || refundProcessing) return;
    setRefundProcessing(true);
    try {
      const res = await fetch(`/api/admin/payments/${refundTarget.id}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: refundReason.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Refund failed.");

      setRefundTarget(null);
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Refund error.");
    } finally {
      setRefundProcessing(false);
    }
  }

  function copyToClipboard(text: string, id: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }
  }

  const getStatusBadge = (status: AdminPayment["status"]) => {
    switch (status) {
      case "paid":
        return "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20";
      case "pending":
      case "processing":
        return "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20";
      case "refunded":
        return "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20";
      case "failed":
      case "cancelled":
      case "expired":
        return "bg-red-100 text-red-800 border-red-200 dark:bg-red-500/10 dark:text-red-300 dark:border-red-500/20";
      default:
        return "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-300";
    }
  };

  return (
    <div className="space-y-8">
      {/* Title & Refresh */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-zinc-950 dark:text-white">
            Payments & Revenue
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Real-time ledger of bid payments, receipts, payment gateway sync, and refunds.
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
          Refresh Ledger
        </button>
      </div>

      {message && (
        <div className="rounded-xl border border-fuchsia-200 bg-fuchsia-50 p-4 text-xs font-semibold text-fuchsia-800 dark:border-fuchsia-500/20 dark:bg-fuchsia-500/10 dark:text-fuchsia-300">
          {message}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-zinc-900/60">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: "All Statuses" },
            { id: "paid", label: "Paid" },
            { id: "pending", label: "Pending" },
            { id: "failed", label: "Failed" },
            { id: "refunded", label: "Refunded" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setStatusFilter(tab.id);
                setPage(1);
              }}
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
        </div>

        <div className="relative min-w-[260px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search email, name, or payment ID…"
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

      {/* Payments Table */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl border border-zinc-200/80 bg-zinc-100 dark:border-white/5 dark:bg-white/5" />
          ))}
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 py-16 text-center dark:border-white/10">
          <p className="text-base font-bold text-zinc-900 dark:text-white">No payments found</p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">Try modifying your search or status filter.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200/80 bg-white shadow-sm dark:border-white/10 dark:bg-zinc-900/60">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-100 bg-zinc-50/50 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:border-white/5 dark:bg-white/[0.02]">
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Creator / Customer</th>
                <th className="px-4 py-3">Post</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Identifiers</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/5">
              {payments.map((p) => {
                const amountFormatted = money.format((p.amountCents || 0) / 100);

                return (
                  <tr key={p.id} className="transition hover:bg-zinc-50/60 dark:hover:bg-white/[0.02]">
                    {/* Date */}
                    <td className="whitespace-nowrap px-4 py-3.5 font-medium text-zinc-500 dark:text-zinc-400">
                      {new Date(p.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>

                    {/* Customer */}
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-zinc-900 dark:text-zinc-100">
                        {p.user?.name || "Anonymous / Creator"}
                      </div>
                      <div className="text-[11px] text-zinc-400">{p.user?.email || "—"}</div>
                    </td>

                    {/* Post */}
                    <td className="px-4 py-3.5">
                      {p.post ? (
                        <Link
                          href={`/post/${p.post.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="font-bold text-fuchsia-600 hover:underline dark:text-fuchsia-400"
                        >
                          @{p.post.handle}
                        </Link>
                      ) : (
                        <span className="text-zinc-400">—</span>
                      )}
                    </td>

                    {/* Amount */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="font-black text-zinc-950 dark:text-white">{amountFormatted}</span>
                      <span className="ml-1 text-[10px] text-zinc-400 uppercase">{p.currency}</span>
                    </td>

                    {/* Status */}
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(p.status)}`}>
                        {p.status}
                      </span>
                    </td>

                    {/* Identifiers */}
                    <td className="px-4 py-3.5 text-[11px] text-zinc-500">
                      <div className="flex items-center gap-1.5 font-mono">
                        <span title={p.id}>ID: {p.id.slice(-6)}</span>
                        <button
                          onClick={() => copyToClipboard(p.id, p.id)}
                          className="text-zinc-400 hover:text-zinc-600"
                          title="Copy ID"
                        >
                          {copiedId === p.id ? "✓" : "📋"}
                        </button>
                      </div>
                      {p.providerPaymentId && (
                        <div className="mt-0.5 truncate text-[10px] text-zinc-400" title={p.providerPaymentId}>
                          Provider: {p.providerPaymentId.slice(-8)}
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.invoiceUrl && (
                          <a
                            href={p.invoiceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg border border-zinc-200 px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
                          >
                            Receipt ↗
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => handleSync(p.id)}
                          disabled={syncingId === p.id}
                          className="rounded-lg border border-zinc-200 px-2 py-1 text-[11px] font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/5"
                          title="Sync state from Dodo"
                        >
                          {syncingId === p.id ? "Syncing…" : "Sync"}
                        </button>

                        {p.status === "paid" && (
                          <button
                            type="button"
                            onClick={() => {
                              setRefundTarget(p);
                              setRefundReason("Requested by customer");
                            }}
                            className="rounded-lg border border-red-200 bg-red-50/60 px-2 py-1 text-[11px] font-bold text-red-600 hover:bg-red-100 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                          >
                            Refund
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-zinc-200/80 pt-4 dark:border-white/10">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 disabled:opacity-40 dark:border-white/10 dark:text-zinc-300"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              className="rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 disabled:opacity-40 dark:border-white/10 dark:text-zinc-300"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {refundTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-zinc-900">
            <h3 className="text-lg font-black tracking-tight text-zinc-950 dark:text-white">
              Issue Refund
            </h3>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              This will refund {money.format(refundTarget.amountCents / 100)} through Dodo Payments and hide the associated post.
            </p>

            <div className="mt-4">
              <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Reason for Refund:
              </label>
              <input
                type="text"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-800 outline-none transition focus:border-red-500 dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100"
                placeholder="Reason for audit log and Dodo invoice..."
              />
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                disabled={refundProcessing}
                className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleRefund}
                disabled={refundProcessing}
                className="rounded-xl bg-red-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-red-700 disabled:opacity-50"
              >
                {refundProcessing ? "Processing Refund…" : "Confirm Refund"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
