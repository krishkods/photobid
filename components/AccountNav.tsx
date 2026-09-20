"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type CurrentUser = { email: string; name: string };

export default function AccountNav() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then(async (response) => response.ok ? response.json() : null)
      .then((data) => {
        if (active && data?.user) setUser(data.user);
      })
      .catch(() => undefined)
      .finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  if (!loaded) return <div className="h-10 w-[156px]" aria-hidden="true" />;

  if (!user) {
    return <>
      <Link href="/login" className="hidden px-3 text-sm font-semibold sm:block">Log in</Link>
      <Link href="/signup" className="rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-fuchsia-500 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200">Create account</Link>
    </>;
  }

  const label = user.name || user.email.split("@")[0];
  const initial = label.charAt(0).toUpperCase();
  return <Link href="/profile" className="group flex items-center gap-2 rounded-full border border-zinc-200 bg-white/70 py-1 pl-1 pr-3 text-sm font-semibold transition hover:border-fuchsia-300 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10" aria-label="Open your profile">
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-fuchsia-500 to-violet-500 text-xs font-black text-white">{initial}</span>
    <span className="hidden max-w-24 truncate sm:block">{label}</span>
  </Link>;
}
