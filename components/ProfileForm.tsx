"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import UserPosts from "@/components/UserPosts";
import PaymentHistory from "@/components/PaymentHistory";

type Profile = {
  email: string;
  name: string;
  description: string;
  socialMedia: { instagram?: string; tiktok?: string; x?: string; website?: string };
  hasPassword?: boolean;
  provider?: string;
  isGoogleLinked?: boolean;
};
const emptyProfile: Profile = { email: "", name: "", description: "", socialMedia: {}, hasPassword: false, isGoogleLinked: false };

export default function ProfileForm() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Link status banner
  const [linkStatusMessage, setLinkStatusMessage] = useState<{ text: string; error: boolean } | null>(null);

  useEffect(() => {
    // Check URL params on client
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("success") === "google_linked") {
        setLinkStatusMessage({ text: "Your Google account was successfully connected.", error: false });
      } else if (params.get("error") === "google_already_linked") {
        setLinkStatusMessage({ text: "This Google account is already linked to another user.", error: true });
      }
    }

    fetch("/api/auth/me")
      .then(async (response) => {
        if (response.status === 401) { router.replace("/login"); return null; }
        if (!response.ok) throw new Error("Could not load your profile.");
        return response.json();
      })
      .then((data) => {
        if (data?.user) {
          setProfile({
            ...emptyProfile,
            ...data.user,
            socialMedia: data.user.socialMedia || {},
          });
        }
      })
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

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (newPassword.length < 8) {
      setPasswordMessage("Password must be at least 8 characters long.");
      setPasswordSuccess(false);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage("New password and confirmation do not match.");
      setPasswordSuccess(false);
      return;
    }

    setPasswordBusy(true);
    setPasswordMessage("");
    try {
      const response = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: profile.hasPassword ? currentPassword : undefined,
          newPassword,
          confirmPassword,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update password.");

      setPasswordSuccess(true);
      setPasswordMessage(data.message || "Password updated successfully.");
      setProfile((current) => ({ ...current, hasPassword: true }));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordSuccess(false);
      setPasswordMessage(error instanceof Error ? error.message : "Could not update password.");
    } finally {
      setPasswordBusy(false);
    }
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

      {linkStatusMessage && (
        <div
          role="status"
          className={`mb-6 rounded-2xl p-4 text-sm font-medium ${
            linkStatusMessage.error
              ? "border border-red-200 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
              : "border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
          }`}
        >
          {linkStatusMessage.text}
        </div>
      )}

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

        {/* Security & Password Section */}
        <section className="mt-12 border-t border-zinc-200 pt-8 dark:border-white/10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-fuchsia-500">Security & Sign-in</p>
          
          {/* Google Connection Status */}
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-4 dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z" />
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15Z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z" />
              </svg>
              <div>
                <p className="text-sm font-semibold">Google Account</p>
                <p className="text-xs text-zinc-500">
                  {profile.isGoogleLinked ? "Connected with Google" : "Not connected to a Google account"}
                </p>
              </div>
            </div>

            {profile.isGoogleLinked ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                Connected
              </span>
            ) : (
              <a
                href="/api/auth/google?action=link"
                className="inline-flex items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-white/10 dark:text-white"
              >
                Link Google Account
              </a>
            )}
          </div>

          {/* Password Management */}
          <div className="mt-8">
            <h2 className="text-lg font-black tracking-tight">
              {profile.hasPassword ? "Change Password" : "Create Password"}
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              {profile.hasPassword
                ? "Update your existing account password."
                : "You currently sign in with Google. Set a password to also log in with your email and password."}
            </p>

            <form onSubmit={savePassword} className="mt-5 space-y-4">
              {profile.hasPassword && (
                <div>
                  <label htmlFor="currentPassword" className="mb-2 block text-sm font-semibold">
                    Current password
                  </label>
                  <input
                    id="currentPassword"
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none transition focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-500/10 dark:border-white/10 dark:bg-white/5"
                  />
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="newPassword" className="mb-2 block text-sm font-semibold">
                    {profile.hasPassword ? "New password" : "Password"}
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none transition focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-500/10 dark:border-white/10 dark:bg-white/5"
                  />
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold">
                    Confirm {profile.hasPassword ? "new " : ""}password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="h-12 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none transition focus:border-fuchsia-400 focus:ring-4 focus:ring-fuchsia-500/10 dark:border-white/10 dark:bg-white/5"
                  />
                </div>
              </div>

              {passwordMessage && (
                <p
                  role="status"
                  className={
                    passwordSuccess
                      ? "rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                      : "rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
                  }
                >
                  {passwordMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={passwordBusy}
                className="rounded-full bg-zinc-950 px-7 py-3 text-sm font-bold text-white transition hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-zinc-950"
              >
                {passwordBusy
                  ? "Saving…"
                  : profile.hasPassword
                  ? "Change Password"
                  : "Create Password"}
              </button>
            </form>
          </div>
        </section>

        <UserPosts />
        <PaymentHistory />
      </section>
    </div>
  </main>;
}
