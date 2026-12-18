"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import AccountNav from "@/components/AccountNav";
import DethroneTicker from "@/components/DethroneTicker";

export default function Navbar({
  onPublishClick,
}: {
  onPublishClick?: () => void;
}) {
  const pathname = usePathname();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const isDark =
      localStorage.getItem("theme") === "dark" ||
      (!("theme" in localStorage) &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDarkMode(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    document.documentElement.classList.toggle("dark", nextDark);
    localStorage.setItem("theme", nextDark ? "dark" : "light");
  };

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/gallery", label: "Gallery" },
    { href: "/how-it-works", label: "How it works" },
  ];

  return (
    <>
      {/* Breaking Dethroned & Rivalry Live Ticker */}
      <DethroneTicker />

      {/* Main Navbar */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between border-b border-zinc-200/60 px-6 py-4 dark:border-white/[0.07] lg:px-10">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center text-xl font-black tracking-[-0.06em]"
        >
          <Image
            src="/photobid.png"
            alt="Logo"
            width={30}
            height={30}
            className="mr-2 inline-block"
          />
          <span>
            photobid<span className="text-blue-500">.space</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-8 text-sm font-medium md:flex">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 transition-colors duration-200 ${
                  isActive
                    ? "font-bold text-zinc-950 dark:text-white"
                    : "text-zinc-500 hover:text-blue-500 dark:text-zinc-400 dark:hover:text-blue-400"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-400" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">

          <button
            onClick={toggleDarkMode}
            aria-label="Toggle colour theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 bg-white/60 text-lg transition hover:scale-105 dark:border-white/10 dark:bg-white/5"
          >
            {darkMode ? "☀" : "☾"}
          </button>

          <AccountNav />
        </div>
      </nav>

      {/* Mobile Links Bar */}
      <div className="flex items-center justify-center gap-2 border-b border-zinc-200/50 bg-white/40 px-4 py-2.5 backdrop-blur-md dark:border-white/[0.05] dark:bg-zinc-950/40 md:hidden">
        {navLinks.map((link) => {
          const isActive =
            link.href === "/"
              ? pathname === "/"
              : pathname === link.href || pathname.startsWith(`${link.href}/`);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-zinc-950 text-white shadow-sm dark:bg-white dark:text-zinc-950"
                  : "text-zinc-600 hover:text-blue-500 dark:text-zinc-400 dark:hover:text-blue-400"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </>
  );
}
