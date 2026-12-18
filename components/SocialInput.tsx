"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";
import DiscoverySidebar from "@/components/DiscoverySidebar";
import GalleryGrid, { Post, POSTS_PER_PAGE } from "@/components/GalleryGrid";
import SocialSearchHeader from "@/components/SocialSearchHeader";

export default function SocialInput({
  onPublishClick,
}: {
  onPublishClick?: () => void;
} = {}) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  // One unified filter: only one ranking/category can be selected at a time.
  const [activeFilter, setActiveFilter] = useState<string>("all-time");
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState<Post[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);

    try {
      const rankingFilters = [
        "all-time",
        "today",
        "visits",
        "today-visits",
      ];

      const isRankingFilter = rankingFilters.includes(activeFilter);
      const ranking = isRankingFilter ? activeFilter : "all-time";
      const categoryQuery = isRankingFilter
        ? ""
        : `&category=${encodeURIComponent(activeFilter)}`;

      const response = await fetch(
        `/api/posts?page=${page}&q=${encodeURIComponent(query)}&ranking=${ranking}${categoryQuery}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setPosts(data.posts);
      setTotal(data.total);
    } catch (error) {
      console.error(
        error instanceof Error
          ? error.message
          : "Could not load posts."
      );
    } finally {
      setLoading(false);
    }
  }, [page, query, activeFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const pageCount = Math.max(
    1,
    Math.ceil(total / POSTS_PER_PAGE)
  );

  return (
    <section className="relative z-10 mx-auto w-full max-w-7xl px-3 pb-16 sm:px-5 sm:pb-24 lg:px-10">
      <style jsx>{`
        .scrollbar-none {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .scrollbar-none::-webkit-scrollbar {
          display: none;
        }
      `}</style>

      {/* Ambient Section Glow */}
      <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-blue-400/10 blur-[130px] dark:bg-blue-700/10" />

      {/* Top Search UI: Your Next Move & Filters */}
      <SocialSearchHeader
        search={search}
        onSearchChange={setSearch}
        query={query}
        onSearchSubmit={() => {
          setPage(1);
          setQuery(search.replace(/^@/, ""));
        }}
        onSearchClear={() => {
          setSearch("");
          setQuery("");
          setPage(1);
        }}
        activeFilter={activeFilter}
        onFilterChange={(filter) => {
          setActiveFilter(filter);
          setPage(1);
        }}
        total={total}
        onPublishClick={onPublishClick}
      />

      {/* Gallery + Leaderboard */}
      <div
        id="gallery"
        className="grid gap-7 md:gap-8 lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-10"
      >
        {/* Gallery Grid (cards + pagination) */}
        <GalleryGrid
          posts={posts}
          page={page}
          pageCount={pageCount}
          loading={loading}
          onPageChange={setPage}
          onPostsChange={setPosts}
          onReload={load}
        />

        <DiscoverySidebar />
      </div>
    </section>
  );
}
