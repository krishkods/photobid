import Link from "next/link";

const sections = [
  {
    title: "1. Welcome to handle",
    content: (
      <>
        <p>
          These Terms of Service govern your access to and use of handle
          ("Handle", "we", "our", or "us"). Handle is a temporary public-sharing
          platform where users can upload images, add captions and social
          handles, and participate in a time-limited ranking experience.
        </p>

        <p>
          By creating an account or using Handle, you agree to these Terms. If
          you do not agree, please do not use the service.
        </p>
      </>
    ),
  },
  {
    title: "2. Your account",
    content: (
      <>
        <p>
          You are responsible for maintaining the confidentiality of your
          account credentials and for all activity performed through your
          account.
        </p>

        <ul>
          <li>You must provide accurate account information.</li>
          <li>You must keep your password secure.</li>
          <li>You must not share your account with others.</li>
          <li>You must notify us if you suspect unauthorized access.</li>
          <li>You must be legally permitted to use the service.</li>
        </ul>

        <p>
          We may suspend or terminate accounts that violate these Terms,
          applicable law, or the safety of the Handle community.
        </p>
      </>
    ),
  },
  {
    title: "3. Your content and responsibility",
    content: (
      <>
        <p>
          You retain ownership of the content you upload. However, by posting
          content on Handle, you grant us a limited, non-exclusive,
          worldwide, royalty-free license to host, process, display, and
          distribute that content as necessary to operate and improve the
          service.
        </p>

        <p>You are solely responsible for:</p>

        <ul>
          <li>Your uploaded images and captions.</li>
          <li>The social-media handles you publish.</li>
          <li>Obtaining permission to share every image.</li>
          <li>Ensuring your content does not violate another person's rights.</li>
          <li>Ensuring your content complies with applicable laws.</li>
        </ul>

        <p>
          Do not upload content that you do not own or have permission to
          publish.
        </p>
      </>
    ),
  },
  {
    title: "4. Prohibited content and behavior",
    content: (
      <>
        <p>You may not use Handle to:</p>

        <ul>
          <li>Upload illegal, abusive, threatening, or hateful content.</li>
          <li>Harass, impersonate, or target another person.</li>
          <li>Share private or sensitive personal information.</li>
          <li>Upload sexually explicit content involving minors.</li>
          <li>Distribute malware, scams, or deceptive promotions.</li>
          <li>Infringe copyrights, trademarks, or other rights.</li>
          <li>Manipulate rankings through bots, fraud, or automated abuse.</li>
          <li>Attempt to disrupt, reverse engineer, or attack the service.</li>
        </ul>
      </>
    ),
  },
  {
    title: "5. Public content and screenshots",
    content: (
      <>
        <p>
          Content posted on Handle may be visible to other users while it is
          available. Public content can potentially be copied, screenshotted,
          recorded, or redistributed by others.
        </p>

        <p>
          We cannot guarantee that content will not be saved or shared by
          someone else after it is published.
        </p>

        <p>
          Do not post anything that you would not be comfortable becoming
          publicly accessible.
        </p>
      </>
    ),
  },
  {
    title: "6. Image storage and deletion",
    content: (
      <>
        <p>
          Uploaded photos remain available in the public gallery until the
          post owner deletes them or we remove them for a policy violation.
        </p>

        <p>
          Deletion may be affected by technical delays, backups, caching,
          legal preservation requirements, or copies made by third parties.
        </p>

        <p>
          Deleting an image from our storage does not remove screenshots,
          downloads, reposts, or other copies created by others.
        </p>
      </>
    ),
  },
  {
    title: "7. Removal requests",
    content: (
      <>
        <p>
          If you need an image removed, believe content violates your rights,
          or have lost access to your account, contact us at:
        </p>

        <a
          href="mailto:removal@handle.example"
          className="font-semibold text-fuchsia-600 underline underline-offset-4"
        >
          removal@handle.example
        </a>

        <p>
          Include the post link or relevant image details. We may ask for
          reasonable information to verify ownership or the legitimacy of a
          request.
        </p>
      </>
    ),
  },
  {
    title: "8. Disclaimer and limitation of liability",
    content: (
      <>
        <p>
          Handle is provided on an "as is" and "as available" basis. To the
          maximum extent permitted by law, we do not guarantee that the service
          will always be uninterrupted, secure, accurate, or error-free.
        </p>

        <p>
          To the maximum extent permitted by law, Handle is not responsible for
          user-generated content, third-party actions, screenshots,
          redistribution, ranking outcomes, or losses arising from use of the
          service.
        </p>
      </>
    ),
  },
  {
    title: "9. Changes to these Terms",
    content: (
      <p>
        We may update these Terms from time to time. When changes are made, we
        will update the date shown on this page. Continued use of Handle after
        changes become effective means you accept the revised Terms.
      </p>
    ),
  },
  {
  title: "10. Payment and non-refundable purchases",
  content: (
    <>
      <p>
        Certain features on Handle may require payment, including bids,
        promotional placement, or other paid services. Before completing a
        purchase, you will be shown the applicable price and payment details.
      </p>

      <p>
        Unless otherwise required by applicable law, all completed payments are
        final and non-refundable. This includes payments made for bids,
        rankings, promotional visibility, or other digital services.
      </p>

      <p>
        A refund will not be provided because a post receives fewer views,
        ranks lower than expected or is
        removed for violating our Terms, Privacy Policy, or Community
        Guidelines.
      </p>

      <p>
        We may consider refunds where required by law, where a payment was
        duplicated or incorrectly charged, or where Handle determines that a
        refund is appropriate.
      </p>
    </>
  ),
},
  {
    title: "11. Adult content, review, and enforcement",
    content: (
      <>
        <p>Users are responsible for their uploads, labels, rights, permissions, and consent. Legal adult content may be permitted only when accurately labeled NSFW and compliant with applicable law and Photobid policies. NSFW labeling does not make illegal or prohibited content acceptable.</p>
        <p>Sexual content involving minors, child sexual abuse material, non-consensual intimate imagery, revenge pornography, exploitation, blackmail, illegal content, copyright infringement, harassment, fraud, and spam are prohibited.</p>
        <p>Photobid may manually review uploaded content and reports, but does not guarantee that every violation will be detected immediately. Content with a false, misleading, or intentionally evasive label may be removed without refund where permitted by applicable law and applicable purchase terms.</p>
        <p>Violating content may be hidden, rejected, or permanently removed. Associated listings or transactions may be cancelled, and users may lose refund eligibility where legally permitted. Accounts may be restricted, suspended, or permanently deleted for serious or repeated violations. Photobid may cooperate with valid legal requests. These policies do not override mandatory legal consumer protections.</p>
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
            These terms explain how Handle works, what you can post, what you
            are responsible for, and how temporary content is handled.
          </p>

          <p className="mt-4 text-xs font-medium text-zinc-400">
            Last updated: September 20, 2026
          </p>
        </div>

        <article className="rounded-[2rem] border border-white/80 bg-white/80 p-6 shadow-[0_25px_90px_rgba(24,24,27,0.07)] backdrop-blur-2xl sm:p-10">
          <div className="mb-10 rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-900">
            <strong>Important:</strong> Handle is a public sharing platform.
            Only upload content you have the right to share and that you are
            comfortable making publicly visible.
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
              Questions about these Terms? Contact{" "}
              <a
                href="mailto:legal@handle.example"
                className="font-semibold text-fuchsia-600 underline underline-offset-4"
              >
                legal@handle.example
              </a>
              .
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}
