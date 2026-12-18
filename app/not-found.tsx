import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "404 – Page Not Found",
  description: "The page you are looking for does not exist.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-6 text-zinc-950 dark:bg-[#09090b] dark:text-white">
      {/* Background Glow */}
<<<<<<< HEAD
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/10 blur-[130px]" />
=======
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#b82a50]/10 blur-[130px]" />
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8

      <div className="relative z-10 mx-auto w-full max-w-xl text-center">
        {/* Logo / Icon */}
        <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200 bg-white shadow-xl shadow-zinc-950/5 dark:border-white/10 dark:bg-white/[0.05]">
          <Image
            src="/logo.png"
            alt="PhotoBid"
            width={50}
            height={50}
            className="h-9 w-9"
          />
        </div>

        {/* Error Code */}
<<<<<<< HEAD
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-blue-500">
=======
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-[#b82a50]">
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
          Error 404
        </p>

        {/* Heading */}
        <h1 className="text-5xl font-black tracking-[-0.07em] sm:text-7xl">
          Lost the{" "}
<<<<<<< HEAD
          <span className="bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400 bg-clip-text text-transparent">
=======
          <span className="bg-gradient-to-r from-[#b82a50] via-violet-500 to-cyan-400 bg-clip-text text-transparent">
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
            spotlight?
          </span>
        </h1>

        {/* Description */}
        <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-zinc-500 dark:text-zinc-400 sm:text-base">
          This page doesn&apos;t exist, or it has moved somewhere else.
          Let&apos;s get you back to the gallery.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
<<<<<<< HEAD
            className="rounded-full bg-zinc-950 px-6 py-3.5 text-xs font-bold text-white shadow-xl shadow-zinc-950/10 transition hover:-translate-y-1 hover:bg-blue-500 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 sm:text-sm"
=======
            className="rounded-full bg-zinc-950 px-6 py-3.5 text-xs font-bold text-white shadow-xl shadow-zinc-950/10 transition hover:-translate-y-1 hover:bg-[#b82a50] dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 sm:text-sm"
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
          >
            Back to homepage ↗
          </Link>

          <Link
            href="/gallery"
            className="rounded-full border border-zinc-200 bg-white/70 px-6 py-3.5 text-xs font-bold backdrop-blur-xl transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/10 sm:text-sm"
          >
            Explore gallery
          </Link>
        </div>

        {/* Footer Detail */}
        <div className="mt-12 flex items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
<<<<<<< HEAD
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
=======
          <span className="h-1.5 w-1.5 rounded-full bg-[#b82a50]" />
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
          PhotoBid · Find your next obsession
        </div>
      </div>
    </main>
  );
}