"use client";

import { FormEvent } from "react";
import { CATEGORIES } from "@/lib/validation";

type SocialSearchHeaderProps = {
  search: string;
  onSearchChange: (value: string) => void;
  query: string;
  onSearchSubmit: () => void;
  onSearchClear: () => void;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  total: number;
  onPublishClick?: () => void;
};

export default function SocialSearchHeader({
  search,
  onSearchChange,
  query,
  onSearchSubmit,
  onSearchClear,
  activeFilter,
  onFilterChange,
  total,
  onPublishClick,
}: SocialSearchHeaderProps) {
  return (
    <div className="relative mb-8 sm:mb-12">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-2xl font-black tracking-[-0.04em] text-zinc-950 sm:text-3xl dark:text-white">
            Put yourself out there.
          </h2>

          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 sm:text-sm">
            Search by handle, explore categories, or claim your position on the billboard.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onPublishClick && (
            <button
              type="button"
              onClick={onPublishClick}
              className="hidden rounded-full bg-zinc-950 px-4 py-2 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-blue-500 sm:inline-block dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Publish your post ↗
            </button>
          )}

          <span className="rounded-full border border-zinc-200/80 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-zinc-500 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-400">
            {total} active post{total === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <form
        onSubmit={(e: FormEvent<HTMLFormElement>) => {
          e.preventDefault();
          onSearchSubmit();
        }}
        className="group mx-auto flex w-full min-w-0 items-center gap-1.5 rounded-2xl border border-zinc-200/80 bg-white/85 p-1.5 shadow-sm backdrop-blur-xl transition focus-within:border-blue-400 focus-within:shadow-lg focus-within:shadow-blue-500/5 sm:gap-2 sm:p-2 dark:border-white/10 dark:bg-white/[0.04]"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-base text-zinc-500 sm:h-11 sm:w-11 sm:text-lg dark:bg-white/[0.06] dark:text-zinc-300">
          ⌕
        </div>

        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by @handle..."
          className="min-w-0 w-full bg-transparent px-1 text-xs outline-none placeholder:text-zinc-400 sm:px-0 sm:text-sm"
        />

        {search && (
          <button
            type="button"
            onClick={onSearchClear}
            className="px-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
          >
            ×
          </button>
        )}

        <button
          type="submit"
          className="shrink-0 rounded-xl bg-zinc-950 px-3 py-2.5 text-[11px] font-bold text-white transition hover:bg-blue-500 sm:px-4 sm:py-3 sm:text-xs dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
        >
          Search
        </button>
      </form>

      {/* Unified Discovery Navigation */}
      <div className="mt-4 sm:mt-5">
        <div
          className="scrollbar-none flex w-full items-center gap-1 overflow-x-auto pb-1"
          aria-label="Discover and filter posts"
        >
          {[
            {
              id: "all-time",
              label: "All-time",
              icon: "◷",
            },
            {
              id: "today",
              label: "Today",
              icon: "◉",
            },
            {
              id: "visits",
              label: "Attention",
              icon: "↗",
            },
            {
              id: "today-visits",
              label: "Trending",
              icon: "⌁",
            },

            // Categories — "All" is intentionally not shown.
            ...CATEGORIES.map((cat) => ({
              id: cat,
              label: cat,
              icon: "",
            })),
          ].map((item) => {
            const isActive = activeFilter === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onFilterChange(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-semibold transition sm:px-3.5 sm:py-2 sm:text-[11px] ${
                  isActive
                    ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                    : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                }`}
              >
                {item.icon && (
                  <span className="text-[11px] opacity-70">
                    {item.icon}
                  </span>
                )}

                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {query && (
        <p className="mt-3 text-xs text-zinc-400">
          Showing results for{" "}
          <span className="font-semibold text-blue-500">
            @{query}
          </span>
        </p>
      )}
    </div>
  );
}
