import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read the Privacy Policy for PhotoBid. Learn how we collect, store, and protect your personal information, session data, and uploads.",
  alternates: {
    canonical: "/privacy",
  },
  openGraph: {
    title: "Privacy Policy | PhotoBid",
    description:
      "Read the Privacy Policy for PhotoBid. Learn how we collect, store, and protect your personal information, session data, and uploads.",
    url: "https://photobid.space/privacy",
  },
};

const privacySections = [
  {
    title: "1. Who operates Photobid.space",
    content: (
      <>
        <p>
          Photobid.space is currently operated by Krish Khare as an
          independent online service. The service may later be transferred to
          or operated by a registered business entity.
        </p>

        <p>
          This Privacy Policy explains what information Photobid.space may
          collect, why it is used, how it is shared, and how uploaded content
          is handled.
        </p>
      </>
    ),
  },
  {
    title: "2. Information we collect",
    content: (
      <>
        <p>
          We collect information reasonably necessary to provide, secure, and
          improve Photobid.space. Depending on how you use the service, this
          may include:
        </p>

        <ul>
          <li>Email address and account information.</li>
          <li>Authentication and account-security information.</li>
          <li>Uploaded images, captions, labels, and social-media handles.</li>
          <li>Post, ranking, bidding, and transaction-related information.</li>
          <li>Payment status, transaction references, and billing details provided through payment providers.</li>
          <li>Reports, moderation requests, support messages, and related communications.</li>
          <li>Basic device, browser, IP address, and technical information.</li>
          <li>Information generated when you interact with the platform.</li>
        </ul>

        <p>
          We aim to collect only information reasonably necessary for
          operating, protecting, maintaining, and improving the service.
        </p>
      </>
    ),
  },
  {
    title: "3. How we use your information",
    content: (
      <>
        <p>We may use collected information to:</p>

        <ul>
          <li>Create, authenticate, and manage user accounts.</li>
          <li>Publish, display, organize, and rank posts.</li>
          <li>Process bids, payments, refunds, and related transactions.</li>
          <li>Host, compress, deliver, and manage uploaded images.</li>
          <li>Apply content moderation and safety measures.</li>
          <li>Prevent spam, fraud, abuse, malware, and platform manipulation.</li>
          <li>Respond to support, privacy, copyright, and removal requests.</li>
          <li>Investigate reports and enforce our Terms and policies.</li>
          <li>Monitor reliability, performance, security, and user experience.</li>
          <li>Communicate important service, account, or policy updates.</li>
          <li>Comply with applicable legal obligations and valid legal requests.</li>
        </ul>
      </>
    ),
  },
  {
    title: "4. Public information and user responsibility",
    content: (
      <>
        <p>
          Photobid.space is designed around public image sharing. While a post
          is active and available, information associated with it may be
          visible to other users and search engines.
        </p>

        <p>
          Depending on what you submit, public information may include your
          image, caption, NSFW label, social-media handle, ranking, bid-related
          display information, username, or other information included in your
          post.
        </p>

        <p>
          Do not include passwords, financial information, private addresses,
          government identification numbers, private contact details, or
          other sensitive personal information in public posts.
        </p>

        <p>
          You are responsible for ensuring that you have the necessary rights,
          permissions, and lawful basis to upload images or information
          relating to other people. Do not upload another person’s photograph
          without their permission or another valid legal basis.
        </p>
      </>
    ),
  },
  {
    title: "5. Image storage and deletion",
    content: (
      <>
        <p>
          Uploaded images may remain stored and publicly available indefinitely
          until you delete them, unless Photobid.space removes, restricts, or
          disables access to them under our policies, for legal reasons, for
          security purposes, or for operational reasons.
        </p>

        <p>
          Deleting a post or image may not immediately remove cached versions,
          backups, screenshots, downloads, reposts, or copies created by other
          people. We cannot control copies retained or redistributed by
          third parties.
        </p>

        <p>
          Certain account, payment, security, moderation, and operational
          records may be retained for longer when reasonably necessary for
          legal compliance, fraud prevention, accounting, dispute resolution,
          or enforcement of our agreements.
        </p>
      </>
    ),
  },
  {
    title: "6. Cookies and technical data",
    content: (
      <>
        <p>
          We may use cookies, session identifiers, local storage, and similar
          technologies to keep you signed in, protect accounts, maintain
          security, remember essential preferences, and understand service
          performance.
        </p>

        <p>
          Your browser may allow you to control certain cookies and storage
          technologies. Disabling essential technologies may affect some
          Photobid.space features.
        </p>

        <p>
          We may collect technical information such as browser type, device
          information, approximate location derived from IP address, operating
          system, access times, referring pages, and diagnostic information.
        </p>
      </>
    ),
  },
  {
    title: "7. Payment processing and security",
    content: (
      <>
        <p>
          Payment transactions are processed securely by independent, PCI-DSS
          compliant payment service providers (including Dodo Payments).
          Photobid.space <strong>never sees, intercepts, collects, or stores your
          full credit or debit card numbers, expiration dates, CVVs, or banking
          passwords</strong> on our servers.
        </p>

        <p>
          Payment details entered during checkout are submitted directly to the
          payment processor over encrypted, secure socket layer (TLS/HTTPS)
          connections.
        </p>

        <p>
          We only receive limited, non-sensitive transactional records from the
          payment processor, including payment reference IDs, payment status
          (e.g., succeeded, pending, refunded), transaction currency, amount
          paid, timestamp, and optional card brand/last four digits for receipt
          generation and fraud prevention.
        </p>

        <p>
          These records are retained strictly for accounting, taxation, dispute
          resolution, and lawful regulatory compliance. Payment processors handle
          your personal information in accordance with their own respective privacy
          policies and regulatory standards.
        </p>
      </>
    ),
  },
  {
    title: "8. Sharing information",
    content: (
      <>
        <p>
          We do not sell your private account information. We may share limited
          information with service providers that help us operate and protect
          Photobid.space, including providers for:
        </p>

        <ul>
          <li>Hosting and application infrastructure.</li>
          <li>Image storage and content delivery.</li>
          <li>Authentication and account management.</li>
          <li>Payment processing and transaction verification.</li>
          <li>Security, malware detection, and content moderation.</li>
          <li>Analytics, diagnostics, and performance monitoring.</li>
          <li>Email, support, and communication services.</li>
        </ul>

        <p>
          We may also disclose information when reasonably necessary to comply
          with applicable law, respond to valid legal requests, protect users,
          investigate abuse or fraud, enforce our Terms, or protect the rights,
          property, and safety of Photobid.space and others.
        </p>
      </>
    ),
  },
  {
    title: "9. Content moderation and safety",
    content: (
      <>
        <p>
          Uploaded content may be reviewed through automated tools, manual
          moderation, user reports, or a combination of these methods.
        </p>

        <p>
          Images and related information may be processed to identify
          prohibited, harmful, fraudulent, malicious, or policy-violating
          content. We do not guarantee that every violation will be detected
          immediately or that every automated decision will be error-free.
        </p>

        <p>
          Content may be hidden, rejected, restricted, or removed when
          necessary to enforce our policies, protect users, maintain platform
          security, or comply with legal obligations.
        </p>
      </>
    ),
  },
  {
    title: "10. Data security",
    content: (
      <>
        <p>
          We use reasonable technical and organizational measures intended to
          protect information against unauthorized access, misuse, alteration,
          disclosure, or destruction.
        </p>

        <p>
          However, no online service, storage system, transmission method, or
          security measure can be guaranteed to be completely secure. You use
          Photobid.space with this risk in mind.
        </p>
      </>
    ),
  },
  {
    title: "11. Your choices and rights",
    content: (
      <>
        <p>
          Depending on your location and applicable law, you may have rights to
          request access to, correction of, deletion of, or information about
          the personal data we process about you.
        </p>

        <p>
          You may also be able to delete your posts, update certain account
          information, or stop using the service.
        </p>

        <p>
          To submit a privacy or data request, contact us using the details
          provided below. We may need to verify your identity before completing
          certain requests. Some information may be retained where required or
          permitted by law.
        </p>
      </>
    ),
  },
  {
    title: "12. Children’s privacy",
    content: (
      <>
        <p>
          Photobid.space is not intended for children who are not legally
          permitted to use the service in their location.
        </p>

        <p>
          We do not knowingly collect personal information from children in
          violation of applicable law. If you believe that a child has
          provided personal information improperly, please contact us so that
          we can review the matter and take appropriate action.
        </p>
      </>
    ),
  },
  {
    title: "13. International processing",
    content: (
      <>
        <p>
          Photobid.space and its service providers may process or store
          information in countries other than the country where you live.
          Those countries may have data-protection rules that differ from
          those in your jurisdiction.
        </p>

        <p>
          Where required, we will use appropriate safeguards for international
          transfers and processing of personal information.
        </p>
      </>
    ),
  },
  {
    title: "14. Policy updates",
    content: (
      <>
        <p>
          We may update this Privacy Policy as Photobid.space evolves, our
          features change, or legal requirements develop.
        </p>

        <p>
          We will update the date at the top of this page when changes are
          made. Where required by law, we will provide additional notice.
          Continued use of the service after an update means you acknowledge
          the revised policy to the extent permitted by applicable law.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa] text-zinc-900">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-cyan-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -left-40 top-1/3 h-[520px] w-[520px] rounded-full bg-violet-200/40 blur-3xl" />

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
              className="font-semibold text-zinc-950"
              href="/privacy"
            >
              Privacy
            </Link>

            <Link
              className="transition hover:text-zinc-950"
              href="/guidelines"
            >
              Guidelines
            </Link>
          </nav>

          <Link
            href="/"
            className="rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-cyan-600"
          >
            Back to app
          </Link>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-20">
        <div className="mb-12 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-cyan-700">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
            Legal / Privacy
          </div>

          <h1 className="text-4xl font-black tracking-[-0.06em] text-zinc-950 sm:text-6xl">
            Your privacy,
            <span className="block bg-gradient-to-r from-cyan-500 via-violet-500 to-fuchsia-500 bg-clip-text text-transparent">
              clearly explained.
            </span>
          </h1>

          <p className="mt-6 text-base leading-8 text-zinc-500">
            This Privacy Policy explains what information Photobid.space may
            collect, why we use it, how it may be shared, and how uploaded
            content is handled.
          </p>

          <p className="mt-4 text-xs font-medium text-zinc-400">
            Last updated: September 22, 2026
          </p>
        </div>

        <article className="rounded-[2rem] border border-white/80 bg-white/80 p-6 shadow-[0_25px_90px_rgba(24,24,27,0.07)] backdrop-blur-2xl sm:p-10">
          <div className="mb-10 flex gap-4 rounded-2xl border border-cyan-200 bg-cyan-50 p-5 text-sm leading-6 text-cyan-950">
            <span className="text-xl">🔒</span>

            <p>
              <strong>Simple principle:</strong> Public posts are public.
              Keep sensitive personal information out of images, captions,
              usernames, and social handles.
            </p>
          </div>

          <div className="space-y-10 text-sm leading-7 text-zinc-600">
            {privacySections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-3 text-lg font-bold tracking-tight text-zinc-950">
                  {section.title}
                </h2>

                <div className="space-y-4 [&_li]:ml-5 [&_li]:list-disc">
                  {section.content}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-12 border-t border-zinc-100 pt-8">
            <p className="text-sm leading-6 text-zinc-500">
              Privacy questions or data requests? Contact the service operator
              through your registered account email or the official support
              channel provided on Photobid.space.
            </p>

            <p className="mt-3 text-xs leading-6 text-zinc-400">
              Before publishing this page, replace the contact instruction
              above with an actual monitored privacy email address or verified
              contact form.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}