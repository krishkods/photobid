import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description:
    "PhotoBid's community standards and rules. Learn about respectful participation, content consent, and safe image sharing.",
  alternates: {
    canonical: "/community-guidelines",
  },
  openGraph: {
    title: "Community Guidelines | PhotoBid",
    description:
      "PhotoBid's community standards and rules. Learn about respectful participation, content consent, and safe image sharing.",
    url: "https://photobid.space/community-guidelines",
  },
};

export default function CommunityGuidelinesPage() {
  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-16 text-zinc-900">
      <Link href="/" className="font-black">
        photobid<span className="text-fuchsia-500">.space</span>
      </Link>

      <h1 className="mt-12 text-4xl font-black">Community Guidelines</h1>

      <div className="mt-8 space-y-5 text-sm leading-7 text-zinc-600">
        <p>
          Photobid.space is intended for creative, respectful, and
          responsible image sharing. Upload only content you have the legal
          right and necessary permission to publish. Respect consent, privacy,
          dignity, and the people represented in your uploads.
        </p>

        <p>
          You must not upload, publish, or distribute another person’s photo
          without their permission or another valid legal basis. This includes
          unauthorized portraits, private images, leaked content,
          non-consensual intimate imagery, impersonation, harassment, and
          images intended to humiliate or exploit someone.
        </p>

        <p>
          You must not upload sexual content involving minors, child sexual
          abuse material, pornography, real nudity, explicit sexual activity,
          sexual exploitation, revenge pornography, blackmail, or other
          non-consensual intimate content. Such content may be removed
          immediately and may be reported to appropriate authorities where
          required by law.
        </p>

        <p>
          Mature or disturbing content, including violence or sensitive
          themes, may be permitted only when it complies with applicable law
          and Photobid.space policies and is accurately marked{" "}
          <strong>NSFW</strong>. NSFW labeling does not make prohibited,
          sexually explicit, nude, exploitative, or illegal content
          acceptable.
        </p>

        <p>
          Do not upload graphic gore, content promoting abuse or exploitation,
          threats, harassment, hate speech, fraud, scams, spam, malware,
          phishing, illegal activity, ranking manipulation, or copyrighted
          material that you do not have permission to use.
        </p>

        <p>
          Users are responsible for their uploaded images, captions, social
          handles, labels, permissions, and legal compliance. Photobid.space
          does not guarantee that every policy violation will be detected
          immediately.
        </p>

        <p>
          Photobid.space may review reports and content, hide or reject
          uploads, remove content without prior notice, cancel related
          transactions, restrict account functionality, suspend accounts, or
          permanently delete accounts for violations of these Guidelines,
          applicable law, or platform policies.
        </p>

        <p>
          False, misleading, or intentionally evasive NSFW labels may result
          in content removal and account enforcement. Any refund decision will
          be handled according to applicable law and the relevant purchase
          terms.
        </p>

        <p>
          If you encounter content that may violate these Guidelines, submit
          a report through{" "}
          <Link
            href="/report"
            className="font-semibold text-fuchsia-600 hover:underline"
          >
            the report page
          </Link>
          .
        </p>
      </div>
    </main>
  );
}