"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function AuthForm({
  mode,
  nextPath,
  initialError,
  initialEmail,
}: {
  mode: "login" | "signup";
  nextPath?: string;
  initialError?: string;
  initialEmail?: string;
}) {
  const [email, setEmail] = useState(initialEmail || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const router = useRouter();
  const isSignup = mode === "signup";
  const destination = nextPath === "/#create" ? "/#create" : "/";
  const nextQuery = destination === "/" ? "" : `?next=${encodeURIComponent(destination)}`;

  useEffect(() => {
    if (initialError) {
      if (initialError === "account_exists_link_required") {
        setMessage(
          `An account with ${initialEmail || "this email"} already exists. Please log in with your password to access your account, or link Google from your Profile settings.`
        );
      } else if (initialError === "account_suspended") {
        setMessage("This account is unavailable.");
      } else if (initialError === "google_cancelled") {
        setMessage("Google sign-in was cancelled.");
      } else if (initialError === "unverified_google_email") {
        setMessage("Your Google email is unverified. Please verify your email with Google first.");
      } else if (initialError === "google_already_linked") {
        setMessage("This Google account is already linked to another user.");
      } else {
        setMessage("Authentication could not be completed. Please try again.");
      }
    }
  }, [initialError, initialEmail]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password.length < 8) {
      setMessage("Use a password with at least 8 characters.");
      return;
    }

    if (isSignup && !accepted) {
      setMessage("Please agree to the terms before continuing.");
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(
        `/api/auth/${isSignup ? "signup" : "login"}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
            ...(isSignup ? { acceptedTerms: accepted } : {}),
            ...(isSignup ? { acceptedContentPolicy: accepted, acceptedGuidelines: accepted } : {}),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      router.push(destination);
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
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

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-1">
        {/* Left marketing section */}
        <section className="hidden flex-1 flex-col justify-between px-10 py-10 lg:flex xl:px-16">
          <Link
            href="/"
            className="inline-flex w-fit text-xl font-black tracking-[-0.06em]"
          >photobid<span className="text-fuchsia-500">.space</span>
          </Link>

          <div className="max-w-lg">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-zinc-600 shadow-sm backdrop-blur-xl">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              A new way to be discovered
            </div>

            <h1 className="text-6xl font-semibold leading-[0.98] tracking-[-0.07em] text-zinc-950 xl:text-7xl">
              Your moment.
              <br />
              <span className="bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
                Your spotlight.
              </span>
            </h1>

            <p className="mt-7 max-w-md text-base leading-7 text-zinc-500">
              Share what makes you unique, discover fresh personalities, and
              let the world find your handle.
            </p>

      {/* Decorative SVG gallery cards */}
<div className="relative mt-12 h-[270px] w-full max-w-[560px]">
  {/* Card 02 */}
  <div className="group absolute left-0 top-12 w-[190px] -rotate-6 rounded-[1.7rem] border border-white/90 bg-white p-3 shadow-xl shadow-fuchsia-500/10 transition duration-500 hover:z-30 hover:-translate-y-3 hover:rotate-0">
    <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-fuchsia-100 via-violet-100 to-indigo-100">
      <svg
        viewBox="0 0 220 150"
        className="h-auto w-full transition duration-500 group-hover:scale-105"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="220" height="150" rx="16" fill="url(#miraBg)" />

        <circle cx="165" cy="35" r="25" fill="#FBCFE8" />
        <circle cx="52" cy="112" r="38" fill="#DDD6FE" />

        <path
          d="M0 130C40 90 65 105 94 77C125 47 157 76 220 22V150H0V130Z"
          fill="#C4B5FD"
          fillOpacity="0.8"
        />

        <circle cx="110" cy="67" r="24" fill="#FDE68A" />
        <path
          d="M86 65C87 39 133 35 137 66C127 55 98 54 86 65Z"
          fill="#7C3AED"
        />
        <path
          d="M84 67C84 99 136 103 138 67C128 78 96 78 84 67Z"
          fill="#F5D0FE"
        />

        <path
          d="M72 150C73 112 91 98 110 98C129 98 147 112 148 150"
          fill="#A78BFA"
        />

        <defs>
          <linearGradient
            id="miraBg"
            x1="0"
            y1="0"
            x2="220"
            y2="150"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FBCFE8" />
            <stop offset="0.55" stopColor="#DDD6FE" />
            <stop offset="1" stopColor="#C7D2FE" />
          </linearGradient>
        </defs>
      </svg>
    </div>

    <div className="flex items-center justify-between px-1 pb-1 pt-3">
      <div>
        <p className="text-xs font-bold text-zinc-900">@mira</p>
        <p className="mt-0.5 text-[10px] text-zinc-400">Creative soul</p>
      </div>

      <span className="text-xs font-black text-fuchsia-500">#02</span>
    </div>
  </div>

  {/* Card 01 */}
  <div className="group absolute left-[125px] top-0 z-20 w-[220px] rotate-3 rounded-[1.8rem] border border-white/90 bg-white p-3 shadow-2xl shadow-violet-500/15 transition duration-500 hover:z-40 hover:-translate-y-3 hover:rotate-0">
    <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-amber-100 via-orange-100 to-rose-100">
      <svg
        viewBox="0 0 240 170"
        className="h-auto w-full transition duration-500 group-hover:scale-105"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="240" height="170" rx="16" fill="url(#youBg)" />

        <circle cx="188" cy="38" r="30" fill="#FED7AA" />
        <circle cx="44" cy="140" r="45" fill="#FDE68A" />

        <path
          d="M0 125C42 102 68 112 100 78C139 36 176 78 240 24V170H0V125Z"
          fill="#FDBA74"
          fillOpacity="0.75"
        />

        <path
          d="M83 72C82 40 158 37 158 72C149 56 97 56 83 72Z"
          fill="#92400E"
        />

        <circle cx="120" cy="78" r="31" fill="#FDE68A" />

        <path
          d="M88 78C89 116 151 116 152 78C139 92 101 92 88 78Z"
          fill="#F59E0B"
        />

        <circle cx="109" cy="78" r="3" fill="#78350F" />
        <circle cx="132" cy="78" r="3" fill="#78350F" />

        <path
          d="M112 91Q120 97 128 91"
          stroke="#92400E"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <path
          d="M70 170C71 126 91 108 120 108C149 108 169 126 170 170"
          fill="#FB7185"
        />

        <path
          d="M26 30L32 42L45 44L35 53L37 66L26 60L15 66L17 53L7 44L20 42L26 30Z"
          fill="#FDE68A"
        />

        <defs>
          <linearGradient
            id="youBg"
            x1="0"
            y1="0"
            x2="240"
            y2="170"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FEF3C7" />
            <stop offset="0.5" stopColor="#FED7AA" />
            <stop offset="1" stopColor="#FECDD3" />
          </linearGradient>
        </defs>
      </svg>
    </div>

    <div className="flex items-center justify-between px-1 pb-1 pt-3">
      <div>
        <p className="text-xs font-bold text-zinc-900">@you</p>
        <p className="mt-0.5 text-[10px] text-zinc-400">Main character</p>
      </div>

      <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-black text-amber-700">
        #01
      </span>
    </div>
  </div>

  {/* Card 03 */}
  <div className="group absolute right-0 top-14 w-[180px] rotate-6 rounded-[1.7rem] border border-white/90 bg-white p-3 shadow-xl shadow-cyan-500/10 transition duration-500 hover:z-30 hover:-translate-y-3 hover:rotate-0">
    <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-cyan-100 via-sky-100 to-blue-100">
      <svg
        viewBox="0 0 220 150"
        className="h-auto w-full transition duration-500 group-hover:scale-105"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="220" height="150" rx="16" fill="url(#noahBg)" />

        <circle cx="165" cy="35" r="26" fill="#BAE6FD" />
        <circle cx="48" cy="118" r="36" fill="#A5F3FC" />

        <path
          d="M0 130C45 91 75 108 109 75C145 40 179 72 220 28V150H0V130Z"
          fill="#7DD3FC"
          fillOpacity="0.8"
        />

        <path
          d="M86 65C88 39 134 38 138 65C128 54 98 54 86 65Z"
          fill="#1E40AF"
        />

        <circle cx="112" cy="74" r="25" fill="#BAE6FD" />

        <path
          d="M87 76C87 108 137 108 138 76C128 88 98 88 87 76Z"
          fill="#38BDF8"
        />

        <circle cx="103" cy="74" r="3" fill="#1E3A8A" />
        <circle cx="121" cy="74" r="3" fill="#1E3A8A" />

        <path
          d="M106 87Q112 92 118 87"
          stroke="#1E40AF"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <path
          d="M70 150C72 116 91 103 112 103C133 103 152 116 154 150"
          fill="#60A5FA"
        />

        <path
          d="M180 20L184 29L194 30L187 37L189 47L180 42L171 47L173 37L166 30L176 29L180 20Z"
          fill="#E0F2FE"
        />

        <defs>
          <linearGradient
            id="noahBg"
            x1="0"
            y1="0"
            x2="220"
            y2="150"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#CFFAFE" />
            <stop offset="0.5" stopColor="#BAE6FD" />
            <stop offset="1" stopColor="#BFDBFE" />
          </linearGradient>
        </defs>
      </svg>
    </div>

    <div className="flex items-center justify-between px-1 pb-1 pt-3">
      <div>
        <p className="text-xs font-bold text-zinc-900">@noah</p>
        <p className="mt-0.5 text-[10px] text-zinc-400">Good energy</p>
      </div>

      <span className="text-xs font-black text-cyan-500">#03</span>
    </div>
  </div>
</div>
          </div>


        </section>

        {/* Auth section */}
        <section className="flex w-full items-center justify-center px-5 py-8 sm:px-8 lg:max-w-xl lg:px-12">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <Link
              href="/"
              className="mb-10 flex items-center justify-center gap-2 text-xl font-black tracking-[-0.06em] lg:hidden"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl text-sm text-white shadow-lg">
                <Image src="/photobid.png" alt="Logo" width={40} height={40} />
              </span>
              photobid<span className="text-fuchsia-500">.space</span>
            </Link>

            <div className="rounded-[2rem] border border-white/80 bg-white/75 p-6 shadow-[0_25px_80px_rgba(24,24,27,0.08)] backdrop-blur-2xl sm:p-9">
              <div className="mb-8">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                  Welcome to photobid.space
                </p>

                <h2 className="text-3xl font-semibold tracking-[-0.05em] text-zinc-950">
                  {isSignup ? "Create your account" : "Welcome back"}
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-500">
                  {isSignup
                    ? "Start sharing your world with everyone."
                    : "Sign in to continue your journey."}
                </p>
              </div>

              {/* Google Sign-In */}
              <a
                href={`/api/auth/google${destination !== "/" ? `?next=${encodeURIComponent(destination)}` : ""}`}
                className="flex h-13 w-full items-center justify-center gap-3 rounded-2xl border border-zinc-200 bg-white font-semibold text-zinc-800 shadow-sm transition hover:bg-zinc-50 hover:shadow"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"
                  />
                </svg>
                <span>{isSignup ? "Sign up with Google" : "Continue with Google"}</span>
              </a>

              <div className="relative my-6 flex items-center justify-center">
                <div className="w-full border-t border-zinc-200" />
                <span className="absolute bg-white/75 px-3 text-xs uppercase tracking-wider text-zinc-400 backdrop-blur-2xl">
                  or continue with email
                </span>
              </div>

              <form onSubmit={submit} className="space-y-5">
                {/* Email */}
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

                {/* Password */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-zinc-700"
                    >
                      Password
                    </label>
                    {!isSignup && (
                      <Link
                        href="/forgot-password"
                        className="text-xs font-semibold text-zinc-500 transition hover:text-violet-600"
                      >
                        Forgot password?
                      </Link>
                    )}
                  </div>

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
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        isSignup ? "new-password" : "current-password"
                      }
                      required
                      minLength={8}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="••••••••"
                      className="h-13 w-full rounded-2xl border border-zinc-200 bg-zinc-50/80 pl-12 pr-12 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-violet-400 focus:bg-white focus:ring-4 focus:ring-violet-500/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((value) => !value)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400 transition hover:text-zinc-800"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>

                {/* Terms */}
                {isSignup && (
                  <label className="flex cursor-pointer items-start gap-3 text-xs leading-5 text-zinc-500">
                    <input
                      type="checkbox"
                      checked={accepted}
                      onChange={(event) => setAccepted(event.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-zinc-300 accent-violet-600"
                    />

                    <span>
                      I agree to the{" "}
                      <Link
                        href="/terms"
                        className="font-medium text-zinc-900 underline underline-offset-4 hover:text-violet-600"
                      >
                        Terms of Service
                      </Link>{" "},{" "}
                      <Link href="/content-policy" className="font-medium text-zinc-900 underline underline-offset-4 hover:text-violet-600">Content Policy</Link>,{" "}and{" "}
                      <Link href="/community-guidelines" className="font-medium text-zinc-900 underline underline-offset-4 hover:text-violet-600">Community Guidelines</Link>,{" "}and{" "}
                      <Link
                        href="/privacy"
                        className="font-medium text-zinc-900 underline underline-offset-4 hover:text-violet-600"
                      >
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                )}

                {/* Error message */}
                {message && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {message}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={busy}
                  className="group relative h-13 w-full overflow-hidden rounded-2xl bg-zinc-950 text-sm font-semibold text-white shadow-xl shadow-zinc-950/15 transition hover:-translate-y-0.5 hover:shadow-2xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

                  <span className="relative">
                    {busy
                      ? "Please wait..."
                      : isSignup
                        ? "Create account →"
                        : "Sign in →"}
                  </span>
                </button>
              </form>

              <div className="mt-8 text-center text-sm text-zinc-500">
                {isSignup
                  ? "Already have an account?"
                  : "Don't have an account?"}{" "}
                <Link
                  href={`${isSignup ? "/login" : "/signup"}${nextQuery}`}
                  className="font-semibold text-zinc-950 underline decoration-zinc-300 underline-offset-4 transition hover:text-violet-600"
                >
                  {isSignup ? "Sign in" : "Create one"}
                </Link>
              </div>
            </div>

            <p className="mt-6 text-center text-xs leading-5 text-zinc-400">
              By continuing, you agree to use photobid.space responsibly and
              respectfully.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
