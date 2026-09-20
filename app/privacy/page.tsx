import Link from "next/link";

const privacySections = [
  {
    title: "1. Information we collect",
    content: (
      <>
        <p>
          We collect information needed to provide and secure Handle. This
          may include:
        </p>

        <ul>
          <li>Email address and account credentials.</li>
          <li>Uploaded images, captions, and social handles.</li>
          <li>Bid or ranking information connected to your posts.</li>
          <li>Basic device, browser, and technical information.</li>
          <li>Messages you send to our support team.</li>
        </ul>

        <p>
          We aim to collect only information that is reasonably necessary to
          operate, protect, and improve the service.
        </p>
      </>
    ),
  },
  {
    title: "2. How we use your information",
    content: (
      <>
        <p>We may use collected information to:</p>

        <ul>
          <li>Create and manage your account.</li>
          <li>Display and rank your posts.</li>
          <li>Provide temporary image hosting.</li>
          <li>Prevent spam, fraud, and abuse.</li>
          <li>Respond to support and removal requests.</li>
          <li>Improve reliability, performance, and user experience.</li>
          <li>Comply with legal obligations.</li>
        </ul>
      </>
    ),
  },
  {
    title: "3. Public information",
    content: (
      <>
        <p>
          Posts on Handle are designed to be publicly visible while they are
          active. Depending on what you submit, public information may include
          your image, caption, social handle, ranking, and bid-related display
          information.
        </p>

        <p>
          Never include passwords, financial details, private addresses,
          government identification numbers, or other sensitive information in
          a public post.
        </p>
      </>
    ),
  },
  {
    title: "4. Temporary image deletion",
    content: (
      <>
        <p>
          Uploaded photos stop appearing in the public gallery after three days.
          Your R2 storage lifecycle controls deletion of the underlying file.
        </p>

        <p>
          Deletion may not immediately remove cached versions, backups,
          screenshots, downloads, or copies created by other people.
        </p>

        <p>
          Account information and operational records may be retained for
          longer when reasonably necessary for security, legal, accounting, or
          dispute-resolution purposes.
        </p>
      </>
    ),
  },
  {
    title: "5. Cookies and technical data",
    content: (
      <>
        <p>
          We may use cookies, session identifiers, and similar technologies to
          keep you signed in, protect accounts, understand service performance,
          and remember essential preferences.
        </p>

        <p>
          Your browser may allow you to control certain cookies. Disabling
          essential cookies may affect some features of Handle.
        </p>
      </>
    ),
  },
  {
    title: "6. Sharing information",
    content: (
      <>
        <p>
          We do not sell your private account information. We may share limited
          information with service providers that help us operate Handle, such
          as hosting, storage, authentication, security, analytics, and
          infrastructure providers.
        </p>

        <p>
          We may also disclose information when required by law, to protect
          users, investigate abuse, enforce our Terms, or protect the rights
          and safety of Handle and others.
        </p>
      </>
    ),
  },
  {
    title: "7. Your choices and rights",
    content: (
      <>
        <p>
          Depending on your location and applicable law, you may have rights to
          request access, correction, deletion, or information about how your
          data is processed.
        </p>

        <p>
          To submit a request, contact us using the email address associated
          with your account. We may need to verify your identity before
          completing certain requests.
        </p>
      </>
    ),
  },
  {
    title: "8. Children's privacy",
    content: (
      <p>
        Handle is not intended for children who are not legally permitted to
        use the service in their location. We do not knowingly collect
        personal information from children in violation of applicable law.
      </p>
    ),
  },
  {
    title: "9. Policy updates",
    content: (
      <p>
        We may update this Privacy Policy as Handle evolves. We will update
        the date at the top of this page when changes are made. Your continued
        use of the service after an update means you acknowledge the revised
        policy.
      </p>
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
            This Privacy Policy explains what information Handle collects, why
            we use it, and how temporary content is handled.
          </p>

          <p className="mt-4 text-xs font-medium text-zinc-400">
            Last updated: September 20, 2026
          </p>
        </div>

        <article className="rounded-[2rem] border border-white/80 bg-white/80 p-6 shadow-[0_25px_90px_rgba(24,24,27,0.07)] backdrop-blur-2xl sm:p-10">
          <div className="mb-10 flex gap-4 rounded-2xl border border-cyan-200 bg-cyan-50 p-5 text-sm leading-6 text-cyan-950">
            <span className="text-xl">🔒</span>
            <p>
              <strong>Simple principle:</strong> Public posts are public.
              Keep sensitive personal information out of images, captions, and
              social handles.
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
              Privacy questions or data requests? Email{" "}
              <a
                href="mailto:privacy@handle.example"
                className="font-semibold text-cyan-700 underline underline-offset-4"
              >
                privacy@handle.example
              </a>
              .
            </p>
          </div>
        </article>
      </div>
    </main>
  );
}
