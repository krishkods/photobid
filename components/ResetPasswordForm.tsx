"use client";

import Link from "next/link";
import Image from "next/image";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ResetPasswordForm({ token }: { token: string }) {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  // If no token is provided, surface a clear error immediately
  useEffect(() => {
    if (!token) {
      setMessage("This password reset link is missing or invalid. Please request a new one.");
    }
  }, [token]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (newPassword.length < 8) {
      setMessage("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword, confirmPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not reset password.");
      }

      setSuccess(true);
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
          {success ? (
            <div className="space-y-6">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="font-semibold text-emerald-900">Password reset successfully</p>
                <p className="mt-1 text-sm leading-5 text-emerald-800">
                  Your password has been updated. You can now sign in with your new password.
                </p>
              </div>

              <button
                type="button"
                onClick={() => router.push("/login")}
                className="group relative h-13 w-full overflow-hidden rounded-2xl bg-zinc-950 text-sm font-semibold text-white shadow-xl shadow-zinc-950/15 transition hover:-translate-y-0.5 hover:shadow-2xl"
              >
                Sign in with new password →
              </button>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                  Account Recovery
                </p>

                <h1 className="text-3xl font-semibold tracking-[-0.05em] text-zinc-950">
                  Choose a new password
                </h1>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  Enter a new password below. You will need to sign in again after resetting.
                </p>
              </div>

              <form onSubmit={submit} className="space-y-5">
                {/* New password */}
                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-2 block text-sm font-medium text-zinc-700"
                  >
                    New password
                  </label>

                  <div className="relative">
                    <svg
                      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="5" y="10" width="14" height="10" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>

                    <input
                      id="newPassword"
                      name="newPassword"
                      type={showNew ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      placeholder="At least 8 characters"
                      className="h-13 w-full rounded-2xl border border-zinc-200 bg-zinc-50/80 pl-12 pr-16 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      aria-label={showNew ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400 transition hover:text-zinc-800"
                    >
                      {showNew ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* Confirm password */}
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-zinc-700"
                  >
                    Confirm password
                  </label>

                  <div className="relative">
                    <svg
                      className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-400"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <rect x="5" y="10" width="14" height="10" rx="2" />
                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>

                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={confirmPassword}
                      onChange={(event) => setConfirmPassword(event.target.value)}
                      placeholder="Repeat your password"
                      className="h-13 w-full rounded-2xl border border-zinc-200 bg-zinc-50/80 pl-12 pr-16 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={showConfirm ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400 transition hover:text-zinc-800"
                    >
                      {showConfirm ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* Password requirements */}
                <p className="text-xs text-zinc-400">
                  Password must be between 8 and 128 characters long.
                </p>

                {/* Error/status message */}
                {message && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {message}
                    {(message.includes("expired") || message.includes("invalid") || message.includes("missing")) && (
                      <p className="mt-2">
                        <Link href="/forgot-password" className="font-semibold underline underline-offset-2">
                          Request a new reset link
                        </Link>
                      </p>
                    )}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={busy || !token}
                  className="group relative h-13 w-full overflow-hidden rounded-2xl bg-zinc-950 text-sm font-semibold text-white shadow-xl shadow-zinc-950/15 transition hover:-translate-y-0.5 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="relative">
                    {busy ? "Resetting password…" : "Reset password →"}
                  </span>
                </button>

                <div className="text-center">
                  <Link
                    href="/login"
                    className="text-sm font-semibold text-zinc-600 transition hover:text-zinc-950"
                  >
                    &larr; Back to sign in
                  </Link>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
