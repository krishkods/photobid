import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Report Content & Violations",
  description:
    "Report policy violations, copyright infringement, or inappropriate content confidentially to the PhotoBid safety and moderation team.",
  alternates: {
    canonical: "/report",
  },
  openGraph: {
    title: "Report Content & Violations | PhotoBid",
    description:
      "Report policy violations, copyright infringement, or inappropriate content confidentially to the PhotoBid safety and moderation team.",
    url: "https://photobid.space/report",
  },
};

export default function ReportPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-16 text-zinc-900">
      <Link href="/" className="font-black">
        photobid<span className="text-fuchsia-500">.space</span>
      </Link>

      <h1 className="mt-12 text-4xl font-black">Report Content</h1>

      <div className="mt-8 space-y-5 text-sm leading-7 text-zinc-600">
        <p>
          Use the <strong>Report this post</strong> control beside a post to
          submit a confidential report for review. Select the reason that best
          matches the issue and provide only relevant details.
        </p>

        <p>
          You can report illegal content, sexual content involving minors,
          non-consensual intimate imagery, incorrectly labeled mature or
          sensitive content, harassment or abuse, copyright infringement, spam,
          scams, or other violations of Photobid.space policies.
        </p>

        <p>
          Reports are reviewed according to available information and
          applicable policies. A report does not automatically remove a post.
          Reviewers may dismiss a report or take action such as restricting,
          hiding, removing, or restoring content.
        </p>

        <p>
          To help prevent abuse, reporting features may be rate-limited and
          duplicate or repetitive reports may be limited. Submitting false,
          malicious, or abusive reports may result in restrictions on your
          account.
        </p>

        <p>
          Reporter information is treated as confidential and is not disclosed
          to the reported user except when disclosure is necessary to comply
          with law, protect rights or safety, or respond to a valid legal
          request.
        </p>

        <p>
          If you believe content presents an immediate risk of serious harm or
          involves an emergency, contact the appropriate emergency service or
          law-enforcement authority in your location.
        </p>

        <p>
          For privacy, legal, or other concerns that cannot be reported through
          the post interface, use the official support channel provided by
          Photobid.space.
        </p>
      </div>

      <div className="mt-12 border-t border-zinc-200 pt-6 text-sm text-zinc-500">
        <p>
          Please provide accurate information and avoid including unnecessary
          personal or sensitive data in your report.
        </p>

        <div className="mt-4 flex flex-wrap gap-4">
          <Link href="/terms" className="underline underline-offset-4">
            Terms
          </Link>

          <Link href="/privacy" className="underline underline-offset-4">
            Privacy
          </Link>

          <Link
            href="/community-guidelines"
            className="underline underline-offset-4"
          >
            Community Guidelines
          </Link>
        </div>
      </div>
    </main>
  );
}