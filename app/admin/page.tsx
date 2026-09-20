"use client";

import { useEffect, useState } from "react";

type Report = { _id: string; reason: string; description: string; status: string; createdAt: string; postId?: { handle?: string; caption?: string; visibility?: string } };

export default function AdminPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [message, setMessage] = useState("Loading reports…");

  async function load() {
    const response = await fetch("/api/admin/reports", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) { setMessage(data.error ?? "Could not load reports."); return; }
    setReports(data.reports);
    setMessage("");
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/reports", { cache: "no-store" })
      .then(async (response) => ({ response, data: await response.json() }))
      .then(({ response, data }) => {
        if (!active) return;
        if (!response.ok) { setMessage(data.error ?? "Could not load reports."); return; }
        setReports(data.reports);
        setMessage("");
      })
      .catch(() => { if (active) setMessage("Could not load reports."); });
    return () => { active = false; };
  }, []);

  async function moderate(reportId: string, hidePost: boolean) {
    const reviewerNote = window.prompt("Internal reason for this action:");
    if (!reviewerNote || reviewerNote.trim().length < 3) return;
    if (!window.confirm(hidePost ? "Hide this post and resolve the report?" : "Dismiss this report?")) return;
    const response = await fetch(`/api/admin/reports/${reportId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: hidePost ? "actioned" : "dismissed", hidePost, reviewerNote, confirmed: true }) });
    if (!response.ok) { const data = await response.json(); setMessage(data.error ?? "Could not update report."); return; }
    await load();
  }

  return <main className="mx-auto min-h-screen w-full max-w-5xl px-6 py-14 text-zinc-900 dark:text-white"><h1 className="text-3xl font-black">Moderation queue</h1><p className="mt-2 text-sm text-zinc-500">Review abuse reports and hide violating posts.</p>{message && <p className="mt-6 text-sm text-fuchsia-500">{message}</p>}<div className="mt-8 space-y-4">{reports.map((report) => <article key={report._id} className="rounded-2xl border border-zinc-200 p-5 dark:border-white/10"><div className="flex flex-wrap items-center justify-between gap-3"><p className="font-bold">@{report.postId?.handle ?? "removed post"}</p><span className="text-xs uppercase text-zinc-400">{report.status}</span></div><p className="mt-3 text-sm">Reason: {report.reason}</p>{report.description && <p className="mt-2 text-sm text-zinc-500">{report.description}</p>}<div className="mt-4 flex gap-2"><button onClick={() => moderate(report._id, true)} className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white">Hide post</button><button onClick={() => moderate(report._id, false)} className="rounded-lg border border-zinc-200 px-3 py-2 text-xs font-semibold dark:border-white/10">Dismiss</button></div></article>)}</div></main>;
}
