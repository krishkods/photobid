import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content Policy",
  description: "Content policy for RateMyCountry.lol.",
};

export default function ContentPolicyPage() {
  return (
<<<<<<< HEAD
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-16 text-zinc-900">
      <Link href="/" className="font-black">
        photobid<span className="text-blue-500">.space</span>
      </Link>
=======
    <main className="max-w-3xl mx-auto px-6 py-16 prose prose-invert">
      <h1>Content Policy</h1>
      <p className="text-sm text-zinc-500">Last updated: November 2026</p>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8

      <p>
        RateMyCountry.lol displays publicly visible information associated with votes: voter names, titles, country
        selections, and leaderboard rankings. This Content Policy governs what is permitted.
      </p>

      <h2>Permitted Content</h2>
      <ul>
        <li>Your real or preferred name as a voter</li>
        <li>Official or creative voter titles (Citizen, Ambassador, Delegate, etc.)</li>
        <li>Your genuine country selection</li>
      </ul>

      <h2>Prohibited Content</h2>
      <p>The following are strictly prohibited in voter names, titles, or any user-submitted fields:</p>
      <ul>
        <li>Hate speech, slurs, or content targeting any ethnic, national, or religious group</li>
        <li>Profanity or sexually explicit language</li>
        <li>Impersonation of real individuals, government officials, or organisations</li>
        <li>Spam, URLs, or promotional content</li>
        <li>Content that violates any applicable law</li>
      </ul>

      <h2>Moderation</h2>
      <p>
        We reserve the right to remove, edit, or redact any voter name or title that violates this policy. Repeated
        violations may result in a permanent ban from the platform.
      </p>

<<<<<<< HEAD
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
            className="font-semibold text-blue-600 hover:underline"
          >
            report page
          </Link>
          .
        </p>
      </div>
=======
      <h2>Reporting</h2>
      <p>
        To report a content violation, email{" "}
        <a href="mailto:krishkhare91@gmail.com">krishkhare91@gmail.com</a> with a description of the issue.
      </p>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8
    </main>
  );
}
