"use client";

import { FormEvent, useState } from "react";

type OwnedPost = { id: string; handle: string; socialUrl?: string; caption: string };

export default function PostOwnerActions({ post, onChanged, allowDelete = true }: { post: OwnedPost; onChanged: () => Promise<void>; allowDelete?: boolean }) {
  const [editing, setEditing] = useState(false);
  const [handle, setHandle] = useState(post.handle);
  const [socialUrl, setSocialUrl] = useState(post.socialUrl ?? "");
  const [caption, setCaption] = useState(post.caption);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function edit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/posts/${post.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ handle, socialUrl, caption }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not update post.");
      setEditing(false);
      await onChanged();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not update post."); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!window.confirm("Delete this post? The image cannot be restored from this app.")) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not delete post.");
      await onChanged();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not delete post."); }
    finally { setBusy(false); }
  }

  return <details className="mt-3 text-[10px] text-zinc-400" open={editing} onToggle={(event) => setEditing((event.target as HTMLDetailsElement).open)}><summary className="cursor-pointer hover:text-fuchsia-500">Manage your post</summary><form onSubmit={edit} className="mt-2 space-y-2"><input value={handle} onChange={(event) => setHandle(event.target.value)} maxLength={60} className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200" aria-label="Social handle" /><input value={socialUrl} onChange={(event) => setSocialUrl(event.target.value)} type="url" placeholder="https://social.example/yourhandle" className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200" aria-label="Social media profile link" /><textarea value={caption} onChange={(event) => setCaption(event.target.value)} maxLength={500} rows={2} className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200" aria-label="Caption" /><div className="flex gap-2"><button type="submit" disabled={busy} className="rounded-lg bg-zinc-950 px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-zinc-950">{busy ? "Saving…" : "Save"}</button>{allowDelete && <button type="button" onClick={remove} disabled={busy} className="rounded-lg border border-red-300 px-2 py-1.5 text-xs font-semibold text-red-600 disabled:opacity-50">Delete</button>}</div>{message && <p>{message}</p>}<p>Images and bids cannot be changed after publishing.</p></form></details>;
}
