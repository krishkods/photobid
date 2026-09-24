import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Read the Terms of Service for PhotoBid. Learn about platform rules, payment processing, content ownership, and user responsibilities.",
  alternates: {
    canonical: "/terms",
  },
  openGraph: {
    title: "Terms of Service | PhotoBid",
    description:
      "Read the Terms of Service for PhotoBid. Learn about platform rules, payment processing, content ownership, and user responsibilities.",
    url: "https://photobid.space/terms",
  },
};

const sections = [
  {
    title: "1. Welcome to Photobid.space",
    content: (
      <>
        <p>
          These Terms of Service govern your access to and use of Photobid.space
          ("Photobid.space," "we," "our," or "us"). Photobid.space is a public
          image-sharing platform where users can upload images, add captions and
          social-media handles, and participate in a ranking and bidding
          experience.
        </p>

        <p>
          Photobid.space is currently operated by Krish Khare as an independent
          online service. The service may later be transferred to or operated
          by a registered business entity.
        </p>

        <p>
          By creating an account or using Photobid.space, you agree to these
          Terms. If you do not agree, do not use the service.
        </p>
      </>
    ),
  },
  {
    title: "2. Eligibility and your account",
    content: (
      <>
        <p>
          You may use Photobid.space only if you are legally permitted to use
          the service in your location and can enter into a legally binding
          agreement.
        </p>

        <ul>
          <li>You must provide accurate account information.</li>
          <li>You must keep your password and login credentials secure.</li>
          <li>You must not share your account with others.</li>
          <li>You are responsible for activity performed through your account.</li>
          <li>You must notify us if you suspect unauthorized account access.</li>
          <li>You must comply with applicable laws and these Terms.</li>
        </ul>

        <p>
          We may restrict, suspend, or terminate accounts that violate these
          Terms, applicable law, or the safety and integrity of Photobid.space.
        </p>
      </>
    ),
  },
  {
    title: "3. Your content and responsibility",
    content: (
      <>
        <p>
          You retain ownership of content you upload. By posting content on
          Photobid.space, you grant us a limited, non-exclusive, worldwide,
          royalty-free license to host, store, compress, process, reproduce,
          display, transmit, and distribute that content as reasonably
          necessary to operate, secure, moderate, and improve the service.
        </p>

        <p>
          This license does not transfer ownership of your content to
          Photobid.space. It continues only for as long as reasonably necessary
          for the purposes described above, including technical backups,
          security records, legal preservation, and dispute resolution where
          applicable.
        </p>

        <p>You are solely responsible for:</p>

        <ul>
          <li>Your uploaded images, captions, labels, and descriptions.</li>
          <li>The social-media handles or links you publish.</li>
          <li>Obtaining permission to share every image and identifiable person’s likeness where required.</li>
          <li>Ensuring that you own or have authorization to publish the content.</li>
          <li>Ensuring that your content does not violate another person’s rights.</li>
          <li>Ensuring that your content complies with applicable laws and these Terms.</li>
        </ul>

        <p>
          Do not upload another person’s photograph without their permission or
          another valid legal basis. Do not upload private, leaked, intimate,
          or non-consensual images of others.
        </p>
      </>
    ),
  },
  {
    title: "4. Prohibited content and behavior",
    content: (
      <>
        <p>You may not use Photobid.space to:</p>

        <ul>
          <li>Upload illegal, abusive, threatening, or hateful content.</li>
          <li>Upload another person’s photo without permission or a valid legal basis.</li>
          <li>Harass, threaten, impersonate, exploit, or target another person.</li>
          <li>Share private or sensitive personal information without authorization.</li>
          <li>Upload real nudity, pornography, or sexually explicit material.</li>
          <li>Upload sexual content involving minors or child sexual abuse material.</li>
          <li>Distribute non-consensual intimate imagery, revenge pornography, or leaked private photos.</li>
          <li>Distribute malware, scams, phishing, or deceptive promotions.</li>
          <li>Infringe copyrights, trademarks, privacy rights, publicity rights, or other rights.</li>
          <li>Manipulate rankings through bots, fraud, fake engagement, or automated abuse.</li>
          <li>Attempt to disrupt, reverse engineer, probe, or attack the service.</li>
          <li>Upload content that promotes exploitation, dangerous illegal activity, or abuse.</li>
        </ul>
      </>
    ),
  },
  {
    title: "5. Mature and NSFW content",
    content: (
      <>
        <p>
          Mature, violent, disturbing, or sensitive content may be permitted
          when it complies with applicable law and Photobid.space policies.
          Content that may not be suitable for everyone must be accurately
          marked <strong>NSFW</strong>.
        </p>

        <p>
          NSFW labeling does not permit real nudity, pornography, explicit
          sexual activity, sexual exploitation, or other prohibited material.
          Such content may be removed without notice.
        </p>

        <p>
          Users must not use an NSFW label to disguise, bypass, or
          intentionally misrepresent prohibited content.
        </p>

        <p>
          Photobid.space may determine whether content is suitable for the
          platform and may hide, restrict, reject, or remove content at its
          discretion, subject to applicable law.
        </p>
      </>
    ),
  },
  {
    title: "6. Public content and screenshots",
    content: (
      <>
        <p>
          Content posted on Photobid.space may be visible to other users and
          potentially accessible through search engines while it is available.
          Public content may be copied, screenshotted, recorded, downloaded,
          or redistributed by others.
        </p>

        <p>
          We cannot guarantee that content will not be saved, copied, or shared
          by someone else after publication.
        </p>

        <p>
          Do not post anything that you would not be comfortable becoming
          publicly accessible.
        </p>
      </>
    ),
  },
  {
    title: "7. Image storage and deletion",
    content: (
      <>
        <p>
          Uploaded photos remain available in the public gallery indefinitely
          until the post owner deletes them or Photobid.space removes,
          restricts, or disables access to them.
        </p>

        <p>
          We may remove or restrict content for policy violations, legal
          obligations, security concerns, reports, abuse prevention, or
          operational reasons.
        </p>

        <p>
          Deletion may be affected by technical delays, backups, caching, legal
          preservation requirements, or copies made by third parties.
        </p>

        <p>
          Deleting an image from Photobid.space does not remove screenshots,
          downloads, reposts, or other copies created by others.
        </p>
      </>
    ),
  },
  {
    title: "8. Removal requests and reports",
    content: (
      <>
        <p>
          If you need an image removed, believe content violates your rights,
          or have a safety concern, use the available reporting tools or
          contact the service through the official support channel listed on
          Photobid.space.
        </p>

        <p>
          Include the post link and relevant details. We may request reasonable
          information to verify ownership, identity, consent, or the legitimacy
          of a request.
        </p>

        <p>
          Submitting a report does not guarantee immediate removal or a
          particular outcome. We may investigate, restrict, remove, restore, or
          take other appropriate action.
        </p>
      </>
    ),
  },
  {
    title: "9. Payments, bids, and refunds (Strict No-Refund Policy)",
    content: (
      <>
        <p>
          Certain features on Photobid.space require payment, including
          initial post bids, community boosts, promotional visibility, rankings,
          and digital billboard spotlight placements. Before completing a
          purchase, you will be shown the applicable price, currency, and payment details.
        </p>

        <p>
          <strong>All Bids and Boosts are Final and Non-Refundable:</strong> All
          payments made on Photobid.space represent immediate access to digital
          placement and real-time algorithmic ranking services. Because these
          digital visibility services are executed and fulfilled immediately upon
          successful payment confirmation, <strong>all payments, bids, and boosts
          are strictly final and non-refundable</strong> to the maximum extent
          permitted by applicable law.
        </p>

        <p>
          <strong>Dynamic Leaderboard and Outbidding Acknowledgment:</strong>{" "}
          Photobid.space operates an open, dynamic attention marketplace. You
          explicitly acknowledge and agree that:
        </p>

        <ul>
          <li>A bid or boost does not guarantee permanent placement, a fixed duration in any ranking, or a guaranteed number of views, clicks, or followers.</li>
          <li>Other users may place higher bids or boosts at any time, which will displace your post or rank. Being outbid, pushed down the leaderboard, or knocked off the podium is a core mechanic of the platform and does not constitute a service defect or grounds for a refund.</li>
          <li>Performance, attention ROI, and audience reach fluctuate based on visitor activity, market competition, and content appeal.</li>
        </ul>

        <p>
          <strong>Policy Violations and Moderation Forfeiture:</strong> If a post
          is hidden, restricted, or permanently removed by our moderation team
          due to a violation of our Content Policy, Community Guidelines, or these
          Terms (such as prohibited pornography, non-consensual imagery, copyright
          infringement, or malicious conduct), <strong>all associated bid and boost
          payments are forfeited</strong> and will not be refunded.
        </p>

        <p>
          <strong>Chargebacks and Payment Disputes:</strong> By completing a
          transaction, you agree not to file unjustified chargebacks, payment
          disputes, or claims with your bank or card issuer on grounds of
          dissatisfaction with ranking outcomes, being outbid, or voluntary
          deletion of your post. Users who initiate fraudulent or bad-faith
          disputes may have their accounts, posts, and access permanently revoked.
        </p>

        <p>
          <strong>Exceptional Circumstances and Statutory Rights:</strong> We
          may consider refunds in limited cases where required by applicable law,
          where an inadvertent duplicate charge was processed, or where a verified
          technical billing error occurred. Nothing in this section limits mandatory
          consumer rights that cannot be legally excluded under local law.
        </p>
      </>
    ),
  },
  {
    title: "10. Disclaimer and limitation of liability",
    content: (
      <>
        <p>
          Photobid.space is provided on an "as is" and "as available" basis.
          To the maximum extent permitted by applicable law, we do not
          guarantee that the service will always be uninterrupted, secure,
          accurate, available, or error-free.
        </p>

        <p>
          We do not guarantee specific views, rankings, engagement, earnings,
          audience responses, payment outcomes, or other results from using
          Photobid.space.
        </p>

        <p>
          To the maximum extent permitted by law, Photobid.space is not
          responsible for user-generated content, third-party actions,
          screenshots, downloads, redistribution, ranking outcomes, or losses
          arising from content uploaded or shared by users.
        </p>

        <p>
          Nothing in these Terms excludes or limits liability that cannot be
          excluded or limited under applicable law.
        </p>
      </>
    ),
  },
  {
    title: "11. Changes to these Terms",
    content: (
      <p>
        We may update these Terms from time to time as Photobid.space evolves,
        features change, or legal requirements develop. When changes are made,
        we will update the date shown on this page. Where required by law, we
        will provide additional notice. Continued use of Photobid.space after
        revised Terms become effective means you accept them to the extent
        permitted by applicable law.
      </p>
    ),
  },
  {
    title: "12. Suspension, termination, and service changes",
    content: (
      <>
        <p>
          We may modify, suspend, restrict, or discontinue any part of
          Photobid.space at any time, including features, rankings, payment
          functionality, or content availability.
        </p>

        <p>
          We may suspend or terminate access to an account or remove content
          when we reasonably believe it is necessary to enforce these Terms,
          protect users, investigate abuse, comply with law, or protect the
          service.
        </p>

        <p>
          You may stop using Photobid.space at any time. Provisions concerning
          content rights, public copies, payments, disclaimers, liability,
          disputes, and other provisions that should reasonably survive
          termination will continue to apply.
        </p>
      </>
    ),
  },
  {
    title: "13. Indemnification",
    content: (
      <p>
        To the maximum extent permitted by applicable law, you agree to
        defend, indemnify, and hold harmless Photobid.space and its operator
        from claims, losses, liabilities, damages, costs, and expenses arising
        from your content, your use of the service, your violation of these
        Terms, your violation of applicable law, or your infringement of
        another person’s rights.
      </p>
    ),
  },
  {
    title: "14. Adult content, review, and enforcement",
    content: (
      <>
        <p>
          Users are responsible for their uploads, labels, rights, permissions,
          and consent. Mature, violent, disturbing, or sensitive content may
          be permitted when accurately labeled NSFW and compliant with
          applicable law and Photobid.space policies.
        </p>

        <p>
          Real nudity, pornography, explicit sexual activity, sexual content
          involving minors, child sexual abuse material, non-consensual
          intimate imagery, revenge pornography, sexual exploitation,
          blackmail, and other prohibited sexual material are not allowed.
        </p>

        <p>
          Photobid.space may manually review uploaded content and reports, but
          does not guarantee that every violation will be detected immediately.
          Content with a false, misleading, or intentionally evasive label may
          be removed without notice.
        </p>

        <p>
          Violating content may be hidden, rejected, restricted, or permanently
          removed. Associated listings or transactions may be cancelled, and
          users may lose refund eligibility where legally permitted and
          consistent with applicable purchase terms.
        </p>

        <p>
          Accounts may be restricted, suspended, or permanently deleted for
          serious or repeated violations. Photobid.space may cooperate with
          valid legal requests. These policies do not override mandatory legal
          protections.
        </p>
      </>
    ),
  },
  {
    title: "15. Governing law and disputes",
    content: (
      <>
        <p>
          These Terms are subject to applicable law. Any governing-law or
          jurisdiction provisions will apply only to the extent permitted by
          the laws applicable to you and the service operator.
        </p>

        <p>
          Before pursuing a formal dispute, you agree to make a reasonable
          effort to contact Photobid.space and explain the issue so that the
          matter may be reviewed and potentially resolved informally.
        </p>

        <p>
          This section does not prevent you from exercising mandatory rights or
          remedies available under applicable law.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa] text-zinc-900">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-fuchsia-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-40 h-[520px] w-[520px] rounded-full bg-cyan-100/70 blur-3xl" />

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

            <Link
              className="font-semibold text-zinc-950"
              href="/terms"
            >
              Terms
            </Link>

            <Link className="transition hover:text-zinc-950" href="/privacy">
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
            className="rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-fuchsia-600"
          >
            Back to app
          </Link>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-20">
        <div className="mb-12 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-fuchsia-200 bg-fuchsia-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-fuchsia-600">
            <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-500" />
            Legal / Terms
          </div>

          <h1 className="text-4xl font-black tracking-[-0.06em] text-zinc-950 sm:text-6xl">
            Please read before
            <span className="block bg-gradient-to-r from-fuchsia-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
              you post.
            </span>
          </h1>

          <p className="mt-6 text-base leading-8 text-zinc-500">
            These Terms explain how Photobid.space works, what you can post,
            what you are responsible for, and how content, payments, and
            accounts are handled.
          </p>

          <p className="mt-4 text-xs font-medium text-zinc-400">
            Last updated: September 22, 2026
          </p>
        </div>

        <article className="rounded-[2rem] border border-white/80 bg-white/80 p-6 shadow-[0_25px_90px_rgba(24,24,27,0.07)] backdrop-blur-2xl sm:p-10">
          <div className="mb-10 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900">
            <strong>Important:</strong> Photobid.space is a public image-sharing
            platform. Only upload content you have the right to share and that
            you are comfortable making publicly visible.
          </div>

          <div className="space-y-10 text-sm leading-7 text-zinc-600">
            {sections.map((section) => (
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
              Questions about these Terms? Contact Photobid.space through the
              official support channel provided on the platform.
            </p>

            <p className="mt-3 text-xs leading-6 text-zinc-400">
              Before publishing this page, replace the support instruction with
              an actual monitored legal or support email address or verified
              contact form.
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}