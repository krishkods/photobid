import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Content Policy",
  description:
    "PhotoBid's official content policy. Guidelines on acceptable imagery, intellectual property, adult content labeling, and safety requirements.",
  alternates: {
    canonical: "/content-policy",
  },
  openGraph: {
    title: "Content Policy | PhotoBid",
    description:
      "PhotoBid's official content policy. Guidelines on acceptable imagery, intellectual property, adult content labeling, and safety requirements.",
    url: "https://photobid.space/content-policy",
  },
};

export default function ContentPolicyPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-16 text-zinc-900">
      <Link href="/" className="font-black">
        photobid<span className="text-fuchsia-500">.space</span>
      </Link>

      <h1 className="mt-12 text-4xl font-black">Content Policy</h1>

      <div className="mt-8 space-y-5 text-sm leading-7 text-zinc-600">
        <p>
          Photobid.space is currently operated by Krish Khare as an
          independent online service. Users are responsible for their uploads,
          labels, rights, permissions, consent, and compliance with applicable
          laws.
        </p>

        <p>
          Users may upload mature, violent, disturbing, or sensitive content
          only when it complies with applicable law and Photobid.space
          policies. Such content must be accurately marked{" "}
          <strong>NSFW</strong> where appropriate.
        </p>

        <p>
          NSFW labeling does not permit real nudity, pornography, explicit
          sexual activity, or sexually exploitative material. Photobid.space
          may remove such content at any time, including content that is
          incorrectly labeled, misleadingly categorized, or uploaded to evade
          these restrictions.
        </p>

        <p>
          The following content is strictly prohibited:
        </p>

        <ul className="list-disc space-y-2 pl-5">
          <li>
            Sexual content involving minors or child sexual abuse material.
          </li>
          <li>
            Real nudity, pornography, or explicit sexual activity.
          </li>
          <li>
            Non-consensual intimate imagery, revenge pornography, or leaked
            private photos.
          </li>
          <li>
            Photos of another person uploaded without permission or another
            valid legal basis.
          </li>
          <li>
            Sexual exploitation, blackmail, harassment, or abuse.
          </li>
          <li>
            Illegal, fraudulent, deceptive, or exploitative content.
          </li>
          <li>
            Copyrighted or trademarked material uploaded without authorization.
          </li>
          <li>
            Threats, hate speech, scams, spam, malware, phishing, or ranking
            manipulation.
          </li>
          <li>
            Content that exposes private or sensitive personal information.
          </li>
        </ul>

        <p>
          Photobid.space may manually review uploaded content and reports.
          However, we do not guarantee that every policy violation will be
          detected immediately or that all prohibited content will be prevented
          from appearing on the platform.
        </p>

        <p>
          Content may be hidden, rejected, restricted, or permanently removed
          without prior notice. Associated listings, bids, or transactions may
          be cancelled where appropriate. Refund eligibility will be handled
          according to applicable law and the relevant purchase terms.
        </p>

        <p>
          Accounts may be restricted, suspended, or permanently deleted for
          serious or repeated violations. Photobid.space may preserve or
          disclose information when reasonably necessary to comply with valid
          legal requests, protect users, investigate abuse, or enforce its
          policies.
        </p>

        <p>
          This Content Policy does not override mandatory rights or consumer
          protections provided by applicable law.
        </p>

        <p>
          To report potentially prohibited content, please use our{" "}
          <Link
            href="/report"
            className="font-semibold text-fuchsia-600 hover:underline"
          >
            report page
          </Link>
          .
        </p>
      </div>
    </main>
  );
}