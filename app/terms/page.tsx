import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for RateMyCountry.lol — the global country voting platform.",
};

export default function TermsPage() {
  return (
<<<<<<< HEAD
    <main className="relative min-h-screen overflow-hidden bg-[#fafafa] text-zinc-900">
      <div className="pointer-events-none absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-blue-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 top-40 h-[520px] w-[520px] rounded-full bg-cyan-100/70 blur-3xl" />

      <header className="relative z-10 border-b border-zinc-200/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-black tracking-[-0.07em]"
          >
            photobid<span className="text-blue-500">.space</span>
          </Link>
=======
    <main className="max-w-3xl mx-auto px-6 py-16 prose prose-invert">
      <h1>Terms of Service</h1>
      <p className="text-sm text-zinc-500">Last updated: November 2026</p>

      <p>
        Welcome to <strong>RateMyCountry.lol</strong>. By accessing or using our platform you agree to these Terms of
        Service. Please read them carefully.
      </p>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8

      <h2>1. The Service (Fun Community Project)</h2>
      <p>
        RateMyCountry.lol is an independent, community-driven entertainment project. It is <strong>not</strong> an official government agency, United Nations body, diplomatic registry, or sanctioned national ranking service. All terminology such as &quot;Official Ballot&quot;, &quot;Delegate&quot;, or &quot;Ambassador&quot; is used purely for thematic, entertainment, and gamification purposes.
      </p>
      <p>
        Users pay a flat fee of <strong>$1.00</strong> per vote to cast one vote for any country of their choice. Votes are tallied and displayed on a live community leaderboard.
      </p>

      <h2>2. Eligibility</h2>
      <p>
        You must be at least 18 years old and legally able to enter binding contracts in your jurisdiction. By
        voting, you represent that you meet these requirements.
      </p>

      <h2>3. Payments &amp; Fees</h2>
      <ul>
        <li>Each vote costs <strong>$1.00 total</strong>. There are no additional platform or hidden fees.</li>
        <li>All payments are processed by Dodo Payments. By paying, you also agree to Dodo Payments&apos; terms.</li>
        <li>Fees are non-refundable once a vote has been registered on the leaderboard.</li>
        <li>We do not store payment card details.</li>
      </ul>

      <h2>4. Votes &amp; Leaderboard</h2>
      <ul>
        <li>Each successful payment registers exactly one vote for the selected country.</li>
        <li>The leaderboard is updated in real time as votes are confirmed.</li>
        <li>We reserve the right to remove fraudulent votes or votes obtained by automated means.</li>
        <li>Purchasing votes does not grant any ownership, rights, or guarantees regarding leaderboard position.</li>
      </ul>

<<<<<<< HEAD
          <Link
            href="/"
            className="rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition hover:-translate-y-0.5 hover:bg-blue-600"
          >
            Back to app
          </Link>
        </div>
      </header>

      <div className="relative z-10 mx-auto max-w-4xl px-5 py-12 sm:px-8 sm:py-20">
        <div className="mb-12 max-w-2xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-blue-600">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
            Legal / Terms
          </div>

          <h1 className="text-4xl font-black tracking-[-0.06em] text-zinc-950 sm:text-6xl">
            Please read before
            <span className="block bg-gradient-to-r from-blue-500 via-violet-500 to-cyan-500 bg-clip-text text-transparent">
              you post.
            </span>
          </h1>
=======
      <h2>5. Acceptable Use</h2>
      <p>You agree <strong>not</strong> to:</p>
      <ul>
        <li>Use bots, scripts, or automated tools to cast votes</li>
        <li>Attempt to manipulate, exploit, or reverse-engineer the voting system</li>
        <li>Use stolen or unauthorised payment methods</li>
        <li>Violate any applicable laws or regulations</li>
      </ul>

      <h2>6. Intellectual Property</h2>
      <p>
        All content, design, code, and branding on RateMyCountry.lol is owned by or licensed to us. Country names and
        flag data are in the public domain. You may not copy or reproduce the platform without prior written consent.
      </p>

      <h2>7. Disclaimers &amp; Non-Official Status</h2>
      <p>
        The platform is provided &quot;as is&quot; without any warranty of any kind. <strong>This is a novelty entertainment project and not an official government or diplomatic ranking.</strong> Leaderboard standings are determined solely by user-submitted paid votes and do not reflect any official geopolitical status, socioeconomic metric, diplomatic endorsement, or assessment of any nation.
      </p>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8

      <h2>8. Limitation of Liability</h2>
      <p>
        To the fullest extent permitted by law, RateMyCountry.lol and its operators shall not be liable for any
        indirect, incidental, or consequential damages arising from your use of the platform.
      </p>

      <h2>9. Changes to These Terms</h2>
      <p>
        We may update these Terms at any time. Continued use of the platform after changes constitutes acceptance of
        the updated Terms.
      </p>

      <h2>10. Governing Law</h2>
      <p>
        These Terms are governed by the laws of the jurisdiction in which RateMyCountry.lol is registered, without
        regard to conflict-of-law provisions.
      </p>

      <h2>11. Contact</h2>
      <p>
        Questions? Email us at{" "}
        <a href="mailto:krishkhare91@gmail.com">krishkhare91@gmail.com</a>.
      </p>
    </main>
  );
}
