"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Payment = {
  id: string;
  status: string;
  amountCents: number;
  currency: string;
  createdAt: string;
  processedAt: string | null;
  checkoutUrl?: string | null;
  post: { id: string; handle: string; caption: string } | null;
  receipt: { receiptNumber: string; issuedAt: string } | null;
};

const money = (amountCents: number, currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amountCents / 100);

const dateTime = (value: string | null) =>
  value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "Awaiting confirmation";

export default function PaymentHistory() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [supportEmail, setSupportEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    fetch("/api/payments/history", { cache: "no-store", credentials: "same-origin" })
      .then(async (response) => {
        const data = await response.json() as { payments?: Payment[]; supportEmail?: string | null; error?: string };
        if (!response.ok) throw new Error(data.error || "Could not load payment history.");
        if (!cancelled) {
          setPayments(data.payments || []);
          setSupportEmail(data.supportEmail ?? null);
        }
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "Could not load payment history.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  return (
    <section className="mt-10 border-t border-zinc-200 pt-8 dark:border-white/10" aria-labelledby="payment-history-title">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-500">Billing</p>
      <h2 id="payment-history-title" className="mt-2 text-2xl font-black tracking-tight">Payment history</h2>
      <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
        Your publication payments and receipts. Payments are processed by Dodo Payments; your post is published only after confirmation.
      </p>
      {supportEmail && (
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Billing questions or refund requests:{" "}
          <a href={`mailto:${supportEmail}?subject=${encodeURIComponent("Photobid payment support")}`} className="font-semibold text-fuchsia-600 hover:underline dark:text-fuchsia-300">
            {supportEmail}
          </a>
        </p>
      )}

      {loading && (
        <div className="mt-5 space-y-3" aria-live="polite">
          {[1, 2].map((item) => <div key={item} className="h-24 animate-pulse rounded-2xl bg-zinc-100 dark:bg-white/5" />)}
          <p className="text-sm text-zinc-500">Loading payment history…</p>
        </div>
      )}

      {!loading && error && (
        <div className="mt-5 rounded-2xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && payments.length === 0 && (
        <div className="mt-5 rounded-2xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-white/15 dark:text-zinc-400">
          No publication payments yet. Completed payments and their receipts will appear here.
        </div>
      )}

      {!loading && !error && payments.length > 0 && (
        <ul className="mt-5 space-y-3">
          {payments.map((payment) => (
            <li key={payment.id} className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.025]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-black">{money(payment.amountCents, payment.currency)}</p>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{dateTime(payment.processedAt || payment.createdAt)}</p>
                </div>
                <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold capitalize text-zinc-700 dark:bg-white/10 dark:text-zinc-200">
                  {payment.status}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                {payment.post ? (
                  <Link href={`/post/${payment.post.id}`} className="font-semibold text-fuchsia-600 hover:underline dark:text-fuchsia-300">
                    Related post: @{payment.post.handle}
                  </Link>
                ) : <span className="text-zinc-500">Related post unavailable</span>}
                {payment.checkoutUrl && (payment.status === "pending" || payment.status === "processing") && (
                  <a href={payment.checkoutUrl} className="font-semibold text-fuchsia-600 hover:underline dark:text-fuchsia-300">
                    Complete checkout
                  </a>
                )}
                {payment.receipt ? (
                  <>
                    <Link href={`/api/payments/${payment.id}/receipt`} className="font-semibold text-zinc-700 hover:text-fuchsia-500 dark:text-zinc-200">
                      View receipt {payment.receipt.receiptNumber}
                    </Link>
                    <a href={`/api/payments/${payment.id}/receipt/download`} className="font-semibold text-zinc-700 hover:text-fuchsia-500 dark:text-zinc-200">
                      Download PDF
                    </a>
                  </>
                ) : payment.status === "paid" ? (
                  <span className="text-zinc-500">Receipt is being generated. Refresh shortly.</span>
                ) : null}
                {(payment.status === "failed" || payment.status === "cancelled") && supportEmail && (
                  <a href={`mailto:${supportEmail}?subject=${encodeURIComponent(`Payment issue ${payment.id}`)}`} className="font-semibold text-zinc-700 hover:text-fuchsia-500 dark:text-zinc-200">
                    Contact support
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}