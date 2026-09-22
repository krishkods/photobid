"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import UserPosts from "@/components/UserPosts";
import PaymentHistory from "@/components/PaymentHistory";

type Profile = { email: string; name: string; description: string; socialMedia: { instagram?: string; tiktok?: string; x?: string; website?: string } };
const emptyProfile: Profile = { email: "", name: "", description: "", socialMedia: {} };

export default function ProfileForm() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (response) => {
        if (response.status === 401) { router.replace("/login"); return null; }
        if (!response.ok) throw new Error("Could not load your profile.");
        return response.json();
      })
      .then((data) => { if (data?.user) setProfile({ ...emptyProfile, ...data.user, socialMedia: data.user.socialMedia || {} }); })
      .catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Could not load your profile."))
      .finally(() => setLoading(false));
  }, [router]);

  function updateSocial(field: keyof Profile["socialMedia"], value: string) {
    setProfile((current) => ({ ...current, socialMedia: { ...current.socialMedia, [field]: value } }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your profile.");
      setProfile((current) => ({ ...current, ...data.user, socialMedia: data.user.socialMedia || {} }));
      setMessage("Profile saved.");
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile.");
    } finally { setSaving(false); }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  if (loading) return <main className="flex min-h-screen items-center justify-center bg-[#fafafa] text-sm font-medium text-zinc-500">Loading your profile…</main>;

  return <main className="relative min-h-screen overflow-hidden bg-[#fafafa] px-5 py-8 text-zinc-950 dark:bg-[#08080a] dark:text-white sm:px-8">
    <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-fuchsia-300/20 blur-[120px]" />
    <div className="pointer-events-none absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-cyan-300/20 blur-[120px]" />
    <div className="relative mx-auto max-w-2xl">
      <nav className="mb-12 flex items-center justify-between">
        <Link href="/" className="text-xl font-black tracking-[-0.06em]">photobid<span className="text-fuchsia-500">.space</span></Link>
        <Link href="/" className="text-sm font-semibold text-zinc-500 transition hover:text-fuchsia-500 dark:text-zinc-400">← Back home</Link>
      </nav>
      <section className="rounded-[2rem] border border-zinc-200/80 bg-white/80 p-6 shadow-[0_25px_80px_rgba(24,24,27,0.08)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04] sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-500">Your account</p>
        <h1 className="mt-3 text-4xl font-black tracking-[-0.06em]">Profile settings</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-500 dark:text-zinc-400">Choose how you appear in photobid. Your bio and social links are optional.</p>
        <form onSubmit={save} className="mt-9 space-y-6">
          <div><label htmlFor="email" className="mb-2 block text-sm font-semibold">Email</label><input id="email" value={profile.email} readOnly className="h-12 w-full cursor-not-allowed rounded-xl border border-zinc-200 bg-zinc-100 px-4 text-sm text-zinc-500 dark:border-white/10 dark:bg-white/5" /></div>
          <div><label htmlFor="name" className="mb-2 block text-sm font-semibold">Display name</label><input id="name" value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} required maxLength={80} placeholder="How should people know you?" className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none transition focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-500/10 dark:border-white/10 dark:bg-white/5" /></div>
          <div><label htmlFor="description" className="mb-2 block text-sm font-semibold">About you <span className="font-normal text-zinc-400">(optional)</span></label><textarea id="description" value={profile.description} onChange={(event) => setProfile({ ...profile, description: event.target.value })} maxLength={500} rows={4} placeholder="A short introduction…" className="w-full resize-y rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-500/10 dark:border-white/10 dark:bg-white/5" /></div>
          <div className="border-t border-zinc-200 pt-6 dark:border-white/10"><h2 className="text-lg font-black tracking-tight">Social links <span className="text-sm font-normal text-zinc-400">(optional)</span></h2><p className="mt-1 text-xs text-zinc-500">Add full links, such as https://instagram.com/yourname.</p><div className="mt-4 grid gap-4 sm:grid-cols-2">{([['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['x', 'X / Twitter'], ['website', 'Website']] as const).map(([field, label]) => <div key={field}><label htmlFor={field} className="mb-2 block text-sm font-semibold">{label}</label><input id={field} type="url" value={profile.socialMedia[field] || ""} onChange={(event) => updateSocial(field, event.target.value)} placeholder="https://" className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none transition focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-500/10 dark:border-white/10 dark:bg-white/5" /></div>)}</div></div>
          {message && <p role="status" className={message === "Profile saved." ? "rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"}>{message}</p>}
          <div className="flex flex-wrap gap-3"><button type="submit" disabled={saving} className="rounded-full bg-zinc-950 px-7 py-3 text-sm font-bold text-white transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-950">{saving ? "Saving…" : "Save profile"}</button><button type="button" onClick={logout} className="rounded-full border border-zinc-200 px-7 py-3 text-sm font-bold text-zinc-600 transition hover:border-red-300 hover:text-red-600 dark:border-white/15 dark:text-zinc-300">Log out</button></div>
        </form>
        <UserPosts />
        <PaymentHistory />
      </section>
    </div>
  </main>;
}
