"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { codeToFlagEmoji, getFlagUrl } from "@/lib/countries";

type PaymentStatus =
  | "pending"
  | "processing"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded"
  | "disputed"
  | "expired";

type StatusResponse = {
  status: PaymentStatus;
  countryCode?: string;
  countryName?: string;
  failureReason: string | null;
  supportEmail?: string | null;
};

const terminalStatuses = new Set<PaymentStatus>([
  "paid",
  "failed",
  "cancelled",
  "refunded",
  "disputed",
  "expired",
]);

function PaymentVerificationContent() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("paymentId");
  const isCancelledParam = searchParams.get("cancelled") === "true";

  const [payment, setPayment] = useState<StatusResponse | null>(null);
  const [supportEmail, setSupportEmail] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!paymentId) return;

    let cancelled = false;
    let timer: number | undefined;

    const checkStatus = async () => {
      try {
        const response = await fetch(
          `/api/payments/status/${encodeURIComponent(paymentId)}`,
          {
            cache: "no-store",
            credentials: "same-origin",
          }
        );
        const data = (await response.json()) as StatusResponse & {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(data.error || "Could not confirm vote payment status.");
        }

        if (cancelled) return;
        setPayment(data);
        if (data.supportEmail) setSupportEmail(data.supportEmail);
        setError("");

        if (!terminalStatuses.has(data.status)) {
          timer = window.setTimeout(() => {
            void checkStatus();
          }, 3_000);
        }
      } catch (reason) {
        if (cancelled) return;
        setError(
          reason instanceof Error
            ? reason.message
            : "Could not confirm payment status."
        );
        timer = window.setTimeout(() => {
          void checkStatus();
        }, 5_000);
      }
    };

    void checkStatus();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [paymentId]);

  const status = isCancelledParam && (!payment || payment.status === "pending")
    ? "cancelled"
    : payment?.status;
  const isPaid = status === "paid";
  const isPending = !status || status === "pending" || status === "processing";

  const countryCode = payment?.countryCode || "";
  const countryName = payment?.countryName || "Your country";
  const flagEmoji = countryCode ? codeToFlagEmoji(countryCode) : "🌍";

  return (
<<<<<<< HEAD
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] px-5 py-10 text-zinc-950 dark:bg-[#08080a] dark:text-white">
      <section className="w-full max-w-xl rounded-[2rem] border border-zinc-200/80 bg-white/90 p-7 shadow-[0_25px_80px_rgba(24,24,27,0.08)] dark:border-white/10 dark:bg-white/[0.04] sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-500">Payment verification</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.05em]">Confirming your publication payment</h1>
=======
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] px-5 py-12 text-zinc-950 transition-colors dark:bg-[#08080a] dark:text-white">
      <section className="w-full max-w-xl rounded-[2.5rem] border border-zinc-200/80 bg-white/90 p-8 shadow-[0_25px_80px_rgba(24,24,27,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] sm:p-10">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{flagEmoji}</span>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b82a50]">
            Vote Verification
          </p>
        </div>

        <h1 className="mt-3 text-3xl font-black tracking-[-0.05em] sm:text-4xl">
          {isPaid
            ? `Vote Cast for ${countryName}! 🎉`
            : isCancelledParam
            ? "Checkout Cancelled"
            : "Confirming Your Vote"}
        </h1>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8

        {isPending && !error && (
          <div className="mt-7 rounded-2xl bg-amber-50 p-6 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
            <div className="flex items-center gap-3">
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
              <p className="font-bold">Waiting for payment confirmation…</p>
            </div>
            <p className="mt-2 text-sm leading-6">
              We are confirming your vote payment with Dodo Payments. Once processed, your vote will immediately be added to {countryName} on the global rankings!
            </p>
          </div>
        )}

        {isPaid && (
          <div className="mt-7 rounded-2xl bg-emerald-50 p-6 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
            <div className="flex items-center gap-3">
              {countryCode && (
                <img
                  src={getFlagUrl(countryCode)}
                  alt={countryName}
                  className="h-6 w-9 rounded object-cover shadow-sm"
                />
              )}
              <p className="text-lg font-black text-emerald-900 dark:text-emerald-100">
                +1 Vote Added to {countryName}!
              </p>
            </div>
            <p className="mt-3 text-sm leading-6">
              Your vote has been confirmed. {countryName} has moved closer to the top of the world ranking leaderboard!
            </p>
          </div>
        )}

        {status === "failed" && (
          <div className="mt-7 rounded-2xl bg-red-50 p-6 text-red-800 dark:bg-red-500/10 dark:text-red-200">
            <p className="font-bold">Payment Not Completed</p>
            <p className="mt-2 text-sm leading-6">
              {payment?.failureReason || "The payment could not be processed. No vote was recorded."}
            </p>
          </div>
        )}

        {(status === "cancelled" || status === "expired") && (
          <div className="mt-7 rounded-2xl bg-zinc-100 p-6 text-zinc-800 dark:bg-white/10 dark:text-zinc-200">
            <p className="font-bold">Vote Cancelled</p>
            <p className="mt-2 text-sm leading-6">
              The checkout session was cancelled. You have not been charged.
            </p>
          </div>
        )}

        {error && (
          <div className="mt-7 rounded-2xl bg-red-50 p-6 text-red-800 dark:bg-red-500/10 dark:text-red-200">
            <p className="font-bold">Unable to Confirm Status</p>
            <p className="mt-2 text-sm leading-6">{error}</p>
          </div>
        )}

<<<<<<< HEAD
        {supportEmail && (status === "failed" || status === "refunded" || status === "disputed" || error) && (
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
            Need help with billing? Email{" "}
            <a href={`mailto:${supportEmail}?subject=${encodeURIComponent(paymentId ? `Payment help ${paymentId}` : "Payment help")}`} className="font-semibold text-blue-600 hover:underline dark:text-blue-300">
              {supportEmail}
            </a>
            .
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {isPaid && payment ? (
            <Link href={`/post/${payment.postId}`} className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-500 dark:bg-white dark:text-zinc-950">
              View published post
            </Link>
          ) : (
            <Link href="/" className="rounded-full border border-zinc-200 px-6 py-3 text-sm font-bold transition hover:border-blue-400 dark:border-white/15">
              Back to gallery
            </Link>
          )}
          <Link href="/profile" className="rounded-full border border-zinc-200 px-6 py-3 text-sm font-bold transition hover:border-blue-400 dark:border-white/15">
            Payment history
=======
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-full bg-zinc-950 px-7 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#b82a50] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            View Global Leaderboard ↗
          </Link>
          <Link
            href="/"
            className="rounded-full border border-zinc-200 bg-white/70 px-6 py-3 text-sm font-bold backdrop-blur-xl transition hover:border-zinc-400 dark:border-white/15 dark:bg-white/5"
          >
            Vote for Another Country
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
          </Link>
        </div>

        {supportEmail && (status === "failed" || error) && (
          <p className="mt-8 text-xs text-zinc-400">
            Questions? Contact billing support at{" "}
            <a
              href={`mailto:${supportEmail}`}
              className="font-semibold text-[#b82a50] underline"
            >
              {supportEmail}
            </a>
          </p>
        )}
      </section>
    </main>
  );
}

export default function PaymentVerificationPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#fafafa] text-sm font-medium text-zinc-500 dark:bg-[#08080a] dark:text-zinc-400">
          Confirming vote…
        </main>
      }
    >
      <PaymentVerificationContent />
    </Suspense>
  );
}