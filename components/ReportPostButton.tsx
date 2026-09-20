"use client";

import { FormEvent, useState } from "react";

export default function ReportPostButton({ postId }: { postId: string }) {
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ postId, reason: form.get("reason"), description: form.get("description") }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not submit report.");
      setMessage("Report submitted.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not submit report."); }
    finally { setSending(false); }
  }

  return (
    <details className="mt-3 text-[10px] text-zinc-400">
      <summary className="cursor-pointer hover:text-fuchsia-500">Report this post</summary>
      <form onSubmit={submit} className="mt-2 space-y-2">
        <select name="reason" defaultValue="other_policy_violation" className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200">
          <option value="illegal_content">Illegal content</option><option value="minors">Sexual content involving minors</option><option value="non_consensual_intimate_imagery">Non-consensual intimate imagery</option><option value="mislabelled_explicit_content">Explicit content incorrectly labeled</option><option value="harassment_abuse">Harassment or abuse</option><option value="copyright_infringement">Copyright infringement</option><option value="spam_scam">Spam or scam</option><option value="other_policy_violation">Other policy violation</option>
        </select>
        <input name="description" maxLength={500} placeholder="Optional details" className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs text-zinc-700 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200" />
        <button type="submit" disabled={sending} className="rounded-lg bg-zinc-950 px-2 py-1.5 text-xs font-semibold text-white disabled:opacity-50 dark:bg-white dark:text-zinc-950">{sending ? "Sending…" : "Submit report"}</button>
        {message && <p>{message}</p>}
      </form>
    </details>
  );
}
