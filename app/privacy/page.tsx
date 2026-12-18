import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for RateMyCountry.lol — how we collect, use, and protect your data.",
};

export default function PrivacyPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16 prose prose-invert">
      <h1>Privacy Policy</h1>
      <p className="text-sm text-zinc-500">Last updated: November 2026</p>

<<<<<<< HEAD
      <header className="relative z-10 border-b border-zinc-200/70 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-black tracking-[-0.07em]"
          >
            photobid<span className="text-blue-500">.space</span>
          </Link>
=======
      <p>
        RateMyCountry.lol (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) operates the country ranking and voting
        platform at <strong>ratemycountry.lol</strong>. This Privacy Policy explains what information we collect when
        you use our platform, how we use it, and your rights regarding your data.
      </p>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8

      <h2>1. Information We Collect</h2>
      <h3>Information you provide voluntarily</h3>
      <ul>
        <li>
          <strong>Voter name and title</strong> — displayed on your Ballot Certificate (optional).
        </li>
        <li>
          <strong>Email address</strong> — optional; used only to send your vote confirmation receipt.
        </li>
        <li>
          <strong>Country selection</strong> — the country you choose to vote for.
        </li>
      </ul>

      <h3>Payment information</h3>
      <p>
        Payments are processed securely by <strong>Dodo Payments</strong>. We never store your card number, CVV, or
        full payment details. We receive only a payment confirmation token and amount from Dodo Payments.
      </p>

      <h3>Automatically collected information</h3>
      <ul>
        <li>IP address and approximate geolocation (country-level only)</li>
        <li>Browser type, device type, and operating system</li>
        <li>Referring URL and pages visited on our site</li>
        <li>Timestamps of votes and page interactions</li>
      </ul>

      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>To process your vote and update the country leaderboard</li>
        <li>To send vote confirmation emails (if you provided an email)</li>
        <li>To detect and prevent fraudulent or duplicate voting</li>
        <li>To display your Ballot Certificate on the confirmation page</li>
        <li>To improve and maintain the platform</li>
        <li>To comply with legal obligations</li>
      </ul>

      <h2>3. Sharing of Information</h2>
      <p>We do not sell your personal information. We may share it only:</p>
      <ul>
        <li>
          <strong>With Dodo Payments</strong> — to process your $1.00 payment (the payment gateway).
        </li>
        <li>
          <strong>With Vercel</strong> — our hosting provider, which may log requests in transit.
        </li>
        <li>
          <strong>As required by law</strong> — if compelled by a court order or governmental authority.
        </li>
      </ul>

      <h2>4. Data Retention</h2>
      <p>
        Vote records (country code, vote count, timestamps) are retained indefinitely as they form the public
        leaderboard. Voter name and email data may be retained for up to 90 days for fraud prevention, then deleted.
      </p>

<<<<<<< HEAD
          <h1 className="text-4xl font-black tracking-[-0.06em] text-zinc-950 sm:text-6xl">
            Your privacy,
            <span className="block bg-gradient-to-r from-cyan-500 via-violet-500 to-blue-500 bg-clip-text text-transparent">
              clearly explained.
            </span>
          </h1>
=======
      <h2>5. Cookies &amp; Analytics</h2>
      <p>
        We use <strong>Vercel Analytics</strong> which is privacy-first and does not use cookies or fingerprinting. No
        third-party advertising cookies are placed on this site.
      </p>
>>>>>>> 5d81d0083c73c812c01235d9c41f201224dedde8

      <h2>6. Your Rights</h2>
      <p>
        Depending on your jurisdiction, you may have the right to access, correct, or delete personal information we
        hold about you. To exercise these rights, contact us at{" "}
        <a href="mailto:krishkhare91@gmail.com">krishkhare91@gmail.com</a>.
      </p>

      <h2>7. Children&apos;s Privacy</h2>
      <p>
        RateMyCountry.lol is not directed to children under 13. We do not knowingly collect data from children.
      </p>

      <h2>8. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. The &quot;Last updated&quot; date at the top of this page
        will reflect any changes.
      </p>

      <h2>9. Contact</h2>
      <p>
        Questions? Email us at{" "}
        <a href="mailto:krishkhare91@gmail.com">krishkhare91@gmail.com</a>.
      </p>
    </main>
  );
}
