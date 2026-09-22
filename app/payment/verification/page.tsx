"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

type PaymentStatus = "pending" | "processing" | "paid" | "failed" | "cancelled" | "refunded" | "disputed" | "expired";

type StatusResponse = {
  status: PaymentStatus;
  postId: string;
  failureReason: string | null;
  supportEmail?: string | null;
};

const terminalStatuses = new Set<PaymentStatus>(["paid", "failed", "cancelled", "refunded", "disputed", "expired"]);

function PaymentVerificationContent() {
  const searchParams = useSearchParams();
  const paymentId = searchParams.get("paymentId");
  const [payment, setPayment] = useState<StatusResponse | null>(null);
  const [supportEmail, setSupportEmail] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!paymentId) return;

    let cancelled = false;
    let timer: number | undefined;

    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/payments/status/${encodeURIComponent(paymentId)}`, {
          cache: "no-store",
          credentials: "same-origin",
        });
        const data = await response.json() as StatusResponse & { error?: string };

        if (!response.ok) {
          throw new Error(data.error || "Could not confirm payment status.");
        }

        if (cancelled) return;
        setPayment(data);
        if (data.supportEmail) setSupportEmail(data.supportEmail);
        setError("");

        if (!terminalStatuses.has(data.status)) {
          timer = window.setTimeout(() => { void checkStatus(); }, 3_000);
        }
      } catch (reason) {
        if (cancelled) return;
        setError(reason instanceof Error ? reason.message : "Could not confirm payment status.");
        timer = window.setTimeout(() => { void checkStatus(); }, 5_000);
      }
    };

    void checkStatus();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [paymentId]);

  const status = payment?.status;
  const isPaid = status === "paid";
  const isPending = !status || status === "pending" || status === "processing";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fafafa] px-5 py-10 text-zinc-950 dark:bg-[#08080a] dark:text-white">
      <section className="w-full max-w-xl rounded-[2rem] border border-zinc-200/80 bg-white/90 p-7 shadow-[0_25px_80px_rgba(24,24,27,0.08)] dark:border-white/10 dark:bg-white/[0.04] sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-500">Payment verification</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.05em]">Confirming your publication payment</h1>

        {isPending && !error && (
          <div className="mt-7 rounded-2xl bg-amber-50 p-5 text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
            <p className="font-bold">Payment pending</p>
            <p className="mt-2 text-sm leading-6">We are waiting for secure confirmation from Dodo Payments. Returning from checkout does not publish your post.</p>
          </div>
        )}

        {isPaid && (
          <div className="mt-7 rounded-2xl bg-emerald-50 p-5 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-200">
            <p className="font-bold">Payment successful</p>
            <p className="mt-2 text-sm leading-6">Dodo payment confirmation has been processed and your post is now published.</p>
          </div>
        )}

        {status === "failed" && (
          <div className="mt-7 rounded-2xl bg-red-50 p-5 text-red-800 dark:bg-red-500/10 dark:text-red-200">
            <p className="font-bold">Payment failed</p>
            <p className="mt-2 text-sm leading-6">{payment?.failureReason || "Dodo Payments did not confirm this payment."}</p>
          </div>
        )}

        {(status === "cancelled" || status === "expired") && (
          <div className="mt-7 rounded-2xl bg-zinc-100 p-5 text-zinc-800 dark:bg-white/10 dark:text-zinc-200">
            <p className="font-bold">Payment cancelled</p>
            <p className="mt-2 text-sm leading-6">This checkout was cancelled or expired. Your post has not been published.</p>
          </div>
        )}

        {(status === "refunded" || status === "disputed") && (
          <div className="mt-7 rounded-2xl bg-red-50 p-5 text-red-800 dark:bg-red-500/10 dark:text-red-200">
            <p className="font-bold">Payment requires review</p>
            <p className="mt-2 text-sm leading-6">This payment was refunded or is under dispute. Your post is not available from this confirmation page.</p>
          </div>
        )}

        {!paymentId && (
          <div className="mt-7 rounded-2xl bg-red-50 p-5 text-red-800 dark:bg-red-500/10 dark:text-red-200">
            <p className="font-bold">Unable to confirm payment</p>
            <p className="mt-2 text-sm leading-6">This payment verification link is incomplete.</p>
          </div>
        )}

        {error && (
          <div className="mt-7 rounded-2xl bg-red-50 p-5 text-red-800 dark:bg-red-500/10 dark:text-red-200">
            <p className="font-bold">Unable to confirm payment</p>
            <p className="mt-2 text-sm leading-6">{error}</p>
          </div>
        )}

        {supportEmail && (status === "failed" || status === "refunded" || status === "disputed" || error) && (
          <p className="mt-6 text-sm text-zinc-500 dark:text-zinc-400">
            Need help with billing? Email{" "}
            <a href={`mailto:${supportEmail}?subject=${encodeURIComponent(paymentId ? `Payment help ${paymentId}` : "Payment help")}`} className="font-semibold text-fuchsia-600 hover:underline dark:text-fuchsia-300">
              {supportEmail}
            </a>
            .
          </p>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          {isPaid && payment ? (
            <Link href={`/post/${payment.postId}`} className="rounded-full bg-zinc-950 px-6 py-3 text-sm font-bold text-white transition hover:bg-fuchsia-500 dark:bg-white dark:text-zinc-950">
              View published post
            </Link>
          ) : (
            <Link href="/" className="rounded-full border border-zinc-200 px-6 py-3 text-sm font-bold transition hover:border-fuchsia-400 dark:border-white/15">
              Back to gallery
            </Link>
          )}
          <Link href="/profile" className="rounded-full border border-zinc-200 px-6 py-3 text-sm font-bold transition hover:border-fuchsia-400 dark:border-white/15">
            Payment history
          </Link>
        </div>
      </section>
    </main>
  );
}

export default function PaymentVerificationPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-[#fafafa] text-sm font-medium text-zinc-500 dark:bg-[#08080a] dark:text-zinc-400">Loading payment verification…</main>}>
      <PaymentVerificationContent />
    </Suspense>
  );
}