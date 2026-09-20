"use client";

import { useEffect, useState } from "react";

type Post = { _id: string; handle: string; caption: string; imageUrl: string; contentRating: string; visibility: string; reviewStatus: string; reviewReason?: string | null; reportCount: number; bid: number };
const actions = ["approve", "reject", "hide", "remove", "restore"] as const;

export default function AdminPostReview() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [message, setMessage] = useState("Loading posts...");
  async function load() { const response = await fetch("/api/admin/posts", { cache: "no-store" }); const data = await response.json(); if (!response.ok) { setMessage(data.error ?? "Could not load posts."); return; } setPosts(data.posts); setMessage(""); }
  useEffect(() => { const timer = window.setTimeout(() => { void load(); }, 0); return () => window.clearTimeout(timer); }, []);
  async function act(postId: string, action: typeof actions[number]) { const reason = window.prompt("Internal reason:"); if (!reason || reason.trim().length < 3) return; if (!window.confirm(`${action} this post?`)) return; const response = await fetch(`/api/admin/posts/${postId}/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason, confirmed: true }) }); if (!response.ok) { const data = await response.json(); setMessage(data.error ?? "Could not apply action."); return; } await load(); }
  return <main className="mx-auto min-h-screen max-w-5xl px-6 py-14 text-zinc-900"><h1 className="text-3xl font-black">Post review</h1>{message && <p className="mt-5 text-sm text-fuchsia-600">{message}</p>}<div className="mt-8 space-y-4">{posts.map((post) => <article key={post._id} className="flex gap-4 rounded-2xl border border-zinc-200 p-4"><img src={post.imageUrl} alt="" className="h-24 w-24 rounded-xl object-cover" /><div className="min-w-0 flex-1"><div className="flex flex-wrap justify-between gap-2"><p className="font-bold">@{post.handle}</p><span className="text-xs text-zinc-500">{post.visibility} / {post.reviewStatus} / {post.contentRating}</span></div><p className="mt-2 text-sm text-zinc-600">{post.caption || "No caption"}</p><p className="mt-2 text-xs text-zinc-500">Reports: {post.reportCount ?? 0}</p><div className="mt-3 flex flex-wrap gap-2">{actions.map((action) => <button key={action} type="button" onClick={() => void act(post._id, action)} className="rounded-lg border border-zinc-200 px-2 py-1 text-xs font-semibold capitalize hover:border-fuchsia-400">{action}</button>)}</div></div></article>)}</div></main>;
}
