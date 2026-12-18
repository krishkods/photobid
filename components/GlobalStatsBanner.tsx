
"use client";

import VisitorCount from "@/components/VisitorCount";
import Image from "next/image";
import { usePathname } from "next/navigation";

export default function GlobalStatsBanner() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <section
      aria-label="Platform Statistics"
      className="w-full border-t border-zinc-200/70 bg-white py-7 dark:border-white/10 dark:bg-zinc-950"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-center gap-8 px-6 sm:gap-12">
        {/* Brand label */}
        <div className="flex items-center gap-2">
          <Image
            src="/icons8-competitive-growth-64.png"
            alt=""
            width={14}
            height={14}
            className="h-3.5 w-3.5 dark:invert"
          />

          <span className="text-[10px] font-semibold tracking-[0.12em] text-black dark:text-white">
            THE INTERNET&apos;S BILLBOARD
          </span>
        </div>

        {/* Divider */}
        <div className="h-6 w-px bg-zinc-200 dark:bg-white/10" />

        {/* Visitors */}
        <div className="flex items-center gap-2">
          <VisitorCount />
        </div>
      </div>
    </section>
  );
}