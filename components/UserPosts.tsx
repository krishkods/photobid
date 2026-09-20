"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import PostOwnerActions from "@/components/PostOwnerActions";
import AgeGatedImage from "@/components/AgeGatedImage";

type Post = { id: string; handle: string; socialUrl?: string; caption: string; imageUrl: string | null; contentRating: "general" | "nsfw"; bid: number };

export default function UserPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const load = useCallback(async () => { setLoading(true); try { const response = await fetch("/api/posts?mine=true"); const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not load your posts."); setPosts(data.posts); } catch (error) { setMessage(error instanceof Error ? error.message : "Could not load your posts."); } finally { setLoading(false); } }, []);
  useEffect(() => { void load(); }, [load]);
  return <section className="mt-10 border-t border-zinc-200 pt-8 dark:border-white/10"><div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-500">Your uploads</p><h2 className="mt-2 text-2xl font-black tracking-tight">Posts you manage</h2></div><span className="text-xs text-zinc-400">{posts.length} post{posts.length === 1 ? "" : "s"}</span></div>{loading ? <div className="mt-5 h-28 animate-pulse rounded-2xl bg-zinc-100 dark:bg-white/5" /> : message ? <p className="mt-5 text-sm text-red-600">{message}</p> : posts.length ? <div className="mt-5 space-y-3">{posts.map((post) => <article key={post.id} className="flex gap-3 rounded-2xl border border-zinc-200/80 p-3 dark:border-white/10"><Link href={`/post/${post.id}`} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100"><AgeGatedImage postId={post.id} imageUrl={post.imageUrl} contentRating={post.contentRating} alt={`Post by @${post.handle}`} className="h-full w-full object-cover" /></Link><div className="min-w-0 flex-1"><Link href={`/post/${post.id}`} className="font-bold hover:text-fuchsia-500">@{post.handle}</Link>{post.caption && <p className="mt-1 line-clamp-2 text-xs text-zinc-500 dark:text-zinc-400">{post.caption}</p>}<PostOwnerActions post={post} onChanged={load} /></div></article>)}</div> : <p className="mt-5 rounded-2xl bg-zinc-100 px-4 py-5 text-sm text-zinc-500 dark:bg-white/5">You have not published a post yet.</p>}</section>;
}
