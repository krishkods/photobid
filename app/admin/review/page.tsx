import Link from "next/link";

export default function AdminReviewPage() {
  return <main className="mx-auto min-h-screen max-w-4xl px-6 py-14 text-zinc-900"><h1 className="text-3xl font-black">Manual review</h1><p className="mt-3 text-sm text-zinc-500">Review reported and under-review content manually. Reports do not automatically remove posts.</p><nav className="mt-8 flex gap-4 text-sm font-semibold"><Link href="/admin/posts" className="text-fuchsia-600">Posts</Link><Link href="/admin" className="text-fuchsia-600">Reports</Link></nav></main>;
}
