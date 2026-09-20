import Link from "next/link";

export default function AdminReportsPage() {
  return <main className="mx-auto min-h-screen max-w-4xl px-6 py-14 text-zinc-900"><h1 className="text-3xl font-black">Reports</h1><p className="mt-3 text-sm text-zinc-500">The report queue is available at the moderation dashboard.</p><Link href="/admin" className="mt-6 inline-block text-sm font-semibold text-fuchsia-600">Open moderation queue</Link></main>;
}
