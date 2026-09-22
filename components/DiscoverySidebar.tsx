"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type DiscoveryPost = { id: string; handle: string; socialUrl?: string; profileClickCount?: number; imageUrl: string | null; bid: number };
type Discovery = { rankings: DiscoveryPost[] };

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function PostList({ posts, ranked }: { posts: DiscoveryPost[]; ranked?: boolean }) {
  if (!posts.length) return <p className="py-3 text-xs text-zinc-400">Nothing to show yet.</p>;
  function recordClick(postId: string) { void fetch(`/api/posts/${postId}/profile-click`, { method: "POST", keepalive: true }); }
  return <ol className="space-y-2">{posts.map((post, index) => <li key={post.id}><div className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-fuchsia-50 dark:hover:bg-fuchsia-500/10"><Link href={`/post/${post.id}`} target="_blank" rel="noreferrer" className="group flex min-w-0 flex-1 items-center gap-2">{ranked ? <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-[10px] font-black text-zinc-500 group-hover:bg-fuchsia-500 group-hover:text-white dark:bg-white/10">{index + 1}</span> : <span className="h-7 w-7 shrink-0 rounded-lg bg-zinc-200" />}<span className="min-w-0 flex-1"><span className="block truncate text-xs font-bold">@{post.handle}</span><span className="block text-[10px] text-zinc-400">{ranked ? `${money.format(post.bid)} bid` : "View post"}</span></span></Link>{post.socialUrl && <a href={post.socialUrl} target="_blank" rel="noreferrer" onClick={() => recordClick(post.id)} className="shrink-0 text-xs font-semibold text-fuchsia-500 hover:underline" aria-label={`Visit @${post.handle} social profile`}>↗ <span className="text-zinc-400">{post.profileClickCount ?? 0}</span></a>}<Link href={`/post/${post.id}`} target="_blank" rel="noreferrer" className="text-xs text-zinc-300 transition hover:translate-x-0.5 hover:text-fuchsia-500">→</Link></div></li>)}</ol>;
}

export default function DiscoverySidebar() {
  const [discovery, setDiscovery] = useState<Discovery>({ rankings: [] });
  const [period, setPeriod] = useState<"today" | "all-time">("today");
  const [loading, setLoading] = useState(true);
  const load = useCallback(() => { setLoading(true); fetch(period === "today" ? "/api/posts/discover" : "/api/posts?ranking=all-time&page=1").then(async (response) => response.ok ? response.json() : null).then((data) => { if (data) setDiscovery({ rankings: data.rankings ?? data.posts ?? [] }); }).catch(() => undefined).finally(() => setLoading(false)); }, [period]);
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); window.addEventListener("posts:changed", load); return () => { window.clearTimeout(timer); window.removeEventListener("posts:changed", load); }; }, [load]);
  return <aside><section className="rounded-3xl border border-zinc-200/70 bg-white/70 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.035]"><div className="flex items-center justify-between"><div><p className="text-[10px] font-black uppercase tracking-[0.2em] text-fuchsia-500">{period === "today" ? "Today" : "All-time"}</p><h3 className="mt-1 text-lg font-black tracking-tight">Top rankings</h3></div><span>♛</span></div><p className="mt-2 text-xs text-zinc-400">{period === "today" ? "Today’s highest active bids." : "Highest active bids overall."}</p><div className="my-4 h-px bg-zinc-200/70 dark:bg-white/10" />{loading ? <div className="h-32 animate-pulse rounded-xl bg-zinc-100 dark:bg-white/5" /> : <PostList posts={discovery.rankings} ranked />}<button type="button" onClick={() => setPeriod(period === "today" ? "all-time" : "today")} className="mt-4 w-full rounded-xl border border-zinc-200 px-3 py-2 text-xs font-bold text-zinc-600 hover:border-fuchsia-400 dark:border-white/10 dark:text-zinc-300">{period === "today" ? "See all-time rankings" : "See today’s rankings"}</button></section></aside>;
}
