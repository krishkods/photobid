"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import Image from "next/image";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not process request.");
      }

      setSubmitted(true);
      setMessage(data.message || "If an account with that email exists, we've sent password reset instructions.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen overflow-hidden bg-[#fafafa] text-zinc-900">
      {/* Ambient background gradients */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-fuchsia-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -right-40 h-[600px] w-[600px] rounded-full bg-amber-200/50 blur-3xl" />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-cyan-100/60 blur-3xl" />

      {/* Subtle grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(24,24,27,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(24,24,27,0.035) 1px, transparent 1px)",
          backgroundSize: "42px 42px",
        }}
      />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-8 sm:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2 text-xl font-black tracking-[-0.06em]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl text-sm text-white shadow-lg">
            <Image src="/photobid.png" alt="Logo" width={40} height={40} />
          </span>
          photobid<span className="text-fuchsia-500">.space</span>
        </Link>

        <div className="rounded-[2rem] border border-white/80 bg-white/75 p-6 shadow-[0_25px_80px_rgba(24,24,27,0.08)] backdrop-blur-2xl sm:p-9">
          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
              Account Recovery
            </p>

            <h1 className="text-3xl font-semibold tracking-[-0.05em] text-zinc-950">
              Forgot password?
            </h1>

            <p className="mt-2 text-sm leading-6 text-zinc-500">
              Enter the email address registered with your account and we&apos;ll send you instructions to reset your password.
            </p>
          </div>

          {submitted ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                <p className="font-semibold text-emerald-900">Check your email</p>
                <p className="mt-1 leading-5">{message}</p>
                <p className="mt-2 text-xs text-emerald-700">The link will expire in 20 minutes.</p>
              </div>

              <Link
                href="/login"
                className="flex h-13 w-full items-center justify-center rounded-2xl bg-zinc-950 text-sm font-semibold text-white shadow-xl shadow-zinc-950/15 transition hover:bg-zinc-800"
              >
                &larr; Back to sign in
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-zinc-700"
                >
                  Email address
                </label>

                <div className="relative">
                  <svg
                    className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="h-13 w-full rounded-2xl border border-zinc-200 bg-zinc-50/80 pl-12 pr-4 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                  />
                </div>
              </div>

              {message && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="group relative h-13 w-full overflow-hidden rounded-2xl bg-zinc-950 text-sm font-semibold text-white shadow-xl shadow-zinc-950/15 transition hover:-translate-y-0.5 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="relative">
                  {busy ? "Sending instructions…" : "Send reset link →"}
                </span>
              </button>

              <div className="text-center">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-zinc-600 transition hover:text-zinc-950"
                >
                  &larr; Remember your password? Sign in
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
