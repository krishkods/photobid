import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content Policy",
  description: "Content policy for RateMyCountry.lol.",
};

export default function ContentPolicyPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16 prose prose-invert">
      <h1>Content Policy</h1>
      <p className="text-sm text-zinc-500">Last updated: November 2026</p>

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

      <h2>Reporting</h2>
      <p>
        To report a content violation, email{" "}
        <a href="mailto:report@ratemycountry.lol">report@ratemycountry.lol</a> with a description of the issue.
      </p>
    </main>
  );
}
