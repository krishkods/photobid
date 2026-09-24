import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Platform Guidelines",
  description:
    "PhotoBid platform guidelines. Standards for permitted content, prohibited violations, NSFW labeling, and community integrity.",
  alternates: {
    canonical: "/guidelines",
  },
  openGraph: {
    title: "Platform Guidelines | PhotoBid",
    description:
      "PhotoBid platform guidelines. Standards for permitted content, prohibited violations, NSFW labeling, and community integrity.",
    url: "https://photobid.space/guidelines",
  },
};

const allowed = [
  "Original photos or images you created or have permission to share",
  "Creative, funny, artistic, and personal content",
  "Respectful and relevant captions",
  "Your own social-media handle or a handle you are authorized to publish",
  "Mature or disturbing themes that are accurately labeled NSFW and comply with this policy",
  "Constructive and honest participation in the ranking experience",
];

const prohibited = [
  "Uploading another person’s photo without permission or another valid legal basis",
  "Harassment, bullying, threats, or targeted abuse",
  "Hate speech or attacks against protected groups",
  "Real nudity, pornography, or sexually explicit content",
  "Sexual exploitation or content involving child sexual abuse",
  "Non-consensual intimate imagery, leaked private photos, or revenge pornography",
  "Private information, doxxing, or non-consensual personal exposure",
  "Impersonation, scams, misleading identity claims, or fraud",
  "Copyrighted content you do not have permission to use",
  "Graphic gore, glorification of violence, or dangerous instructions",
  "Spam, bots, fake engagement, or ranking manipulation",
  "Malware, phishing, illegal activity, or malicious links",
];

export default function GuidelinesPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa] text-zinc-900">
      <div className="pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-emerald-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-orange-100/70 blur-3xl" />

      <header className="relative z-10 border-b border-zinc-200/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-black tracking-[-0.07em]"
          >
            photobid<span className="text-fuchsia-500">.space</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-zinc-500 sm:flex">
            <Link className="transition hover:text-zinc-950" href="/">
              Home
            </Link>

            <Link className="transition hover:text-zinc-950" href="/terms">
              Terms
            </Link>

            <Link
              className="transition hover:text-zinc-950"
              href="/privacy"
            >
              Privacy
            </Link>

            <Link
              className="font-semibold text-zinc-950"
              href="/guidelines"
            >
              Guidelines
            </Link>
          </nav>

          <Link
            href="/"
            className="rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-600"
          >
            Back to app
          </Link>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-20">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Community standards
          </div>

          <h1 className="text-4xl font-black tracking-[-0.06em] text-zinc-950 sm:text-6xl">
            Keep it creative.
            <span className="block bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500 bg-clip-text text-transparent">
              Keep it respectful.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-zinc-500">
            Photobid.space works best when people can share their personality
            without being harassed, exposed, deceived, or harmed. These
            guidelines help keep the platform creative, enjoyable, and
            responsible.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-[2rem] border border-emerald-200/80 bg-white/80 p-7 shadow-[0_25px_80px_rgba(16,185,129,0.08)] backdrop-blur-2xl sm:p-9">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-2xl">
              ✓
            </div>

            <h2 className="text-2xl font-black tracking-tight text-zinc-950">
              What belongs here
            </h2>

            <p className="mt-3 text-sm leading-6 text-zinc-500">
              Share content that is authentic, creative, lawful, and
              considerate of other people.
            </p>

            <ul className="mt-7 space-y-4">
              {allowed.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-sm leading-6 text-zinc-600"
                >
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                    ✓
                  </span>

                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-[2rem] border border-red-200/80 bg-white/80 p-7 shadow-[0_25px_80px_rgba(239,68,68,0.06)] backdrop-blur-2xl sm:p-9">
            <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-2xl">
              !
            </div>

            <h2 className="text-2xl font-black tracking-tight text-zinc-950">
              What is not allowed
            </h2>

            <p className="mt-3 text-sm leading-6 text-zinc-500">
              The following content or behavior may be removed and may lead to
              account restrictions or termination.
            </p>

            <ul className="mt-7 space-y-4">
              {prohibited.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-sm leading-6 text-zinc-600"
                >
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-700">
                    ×
                  </span>

                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="mt-6 rounded-[2rem] border border-white/80 bg-white/80 p-7 shadow-[0_25px_80px_rgba(24,24,27,0.06)] backdrop-blur-2xl sm:p-10">
          <div className="grid gap-8 md:grid-cols-[1fr_1.3fr] md:items-center">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-fuchsia-600">
                Before you publish
              </p>

              <h2 className="mt-3 text-3xl font-black tracking-[-0.05em] text-zinc-950">
                Ask yourself three questions.
              </h2>
            </div>

            <div className="space-y-5">
              {[
                "Do I own this image or have permission to share it?",
                "Would I be comfortable with this image being public?",
                "Does this respect the people shown or mentioned?",
              ].map((question, index) => (
                <div key={question} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-950 text-xs font-bold text-white">
                    {index + 1}
                  </span>

                  <p className="pt-1 text-sm leading-6 text-zinc-600">
                    {question}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-[2rem] border border-violet-200 bg-violet-50/80 p-7 sm:p-9">
          <h2 className="text-xl font-black tracking-tight text-violet-950">
            Mature and NSFW content
          </h2>

          <div className="mt-4 space-y-4 text-sm leading-7 text-violet-900/75">
            <p>
              Mature, violent, disturbing, or sensitive themes may be
              permitted when they comply with applicable law and Photobid.space
              policies. Content that may not be suitable for everyone must be
              accurately labeled <strong>NSFW</strong>.
            </p>

            <p>
              NSFW labeling does not permit real nudity, pornography, explicit
              sexual activity, sexual exploitation, or other prohibited
              material. Such content may be removed without notice.
            </p>

            <p>
              Users must not use an NSFW label to disguise, bypass, or
              intentionally misrepresent prohibited content.
            </p>
          </div>
        </section>

        <section className="mt-6 rounded-[2rem] border border-violet-200 bg-violet-50/80 p-7 sm:p-9">
          <h2 className="text-xl font-black tracking-tight text-violet-950">
            See something that breaks the rules?
          </h2>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-violet-900/70">
            If you find content that violates these guidelines, appears to
            expose someone without permission, or creates a safety concern,
            please report it to our moderation team.
          </p>

          <Link
            href="/report"
            className="mt-5 inline-flex rounded-full bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-violet-700"
          >
            Report a concern →
          </Link>
        </section>

        <section className="mt-6 rounded-[2rem] border border-red-200 bg-red-50/80 p-7 sm:p-9">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-2xl">
            🛡️
          </div>

          <h2 className="text-2xl font-black tracking-tight text-red-950">
            Content may be removed without notice
          </h2>

          <div className="mt-4 space-y-4 text-sm leading-7 text-red-950/75">
            <p>
              Photobid.space is a public platform, and we reserve the right to
              remove, restrict, hide, or disable access to any post that
              violates our Terms of Service, Community Guidelines, Content
              Policy, or applicable law.
            </p>

            <p>This includes, but is not limited to, content containing:</p>

            <ul className="ml-5 list-disc space-y-2">
              <li>Real nudity, sexually explicit, or pornographic material.</li>
              <li>Sexual exploitation or non-consensual intimate imagery.</li>
              <li>Content involving child sexual abuse or exploitation.</li>
              <li>Graphic violence, gore, or glorification of violent acts.</li>
              <li>
                Content that promotes abuse, exploitation, or dangerous
                activities.
              </li>
              <li>Harassment, hate speech, threats, or targeted abuse.</li>
              <li>Illegal, fraudulent, deceptive, or rights-infringing material.</li>
              <li>Unauthorized photos of other people or private individuals.</li>
            </ul>

            <p>
              Posts may be removed immediately when necessary to protect users,
              comply with legal obligations, investigate reports, or maintain
              the safety and integrity of the platform.
            </p>

            <p>
              Repeated or serious violations may result in temporary
              suspension, permanent account termination, or other appropriate
              action.
            </p>
          </div>
        </section>

        <p className="mt-10 text-center text-xs leading-6 text-zinc-400">
          These guidelines work alongside our{" "}
          <Link
            href="/terms"
            className="font-semibold text-zinc-700 underline underline-offset-4"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="font-semibold text-zinc-700 underline underline-offset-4"
          >
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </main>
  );
}