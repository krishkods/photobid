import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for RateMyCountry.lol — the global country voting platform.",
};

export default function TermsPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16 prose prose-invert">
      <h1>Terms of Service</h1>
      <p className="text-sm text-zinc-500">Last updated: November 2026</p>

      <p>
        Welcome to <strong>RateMyCountry.lol</strong>. By accessing or using our platform you agree to these Terms of
        Service. Please read them carefully.
      </p>

      <h2>1. The Service</h2>
      <p>
        RateMyCountry.lol is a country ranking and voting platform. Users pay a fixed fee of <strong>$1.00</strong>{" "}
        per vote (plus a $0.49 platform fee, totalling $1.49) to cast one vote for any country. Votes are tallied and
        displayed on a live public leaderboard.
      </p>

      <h2>2. Eligibility</h2>
      <p>
        You must be at least 18 years old and legally able to enter binding contracts in your jurisdiction. By
        voting, you represent that you meet these requirements.
      </p>

      <h2>3. Payments &amp; Fees</h2>
      <ul>
        <li>Each vote costs <strong>$1.00</strong> (vote bid) + <strong>$0.49</strong> platform fee = <strong>$1.49 total</strong>.</li>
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

      <h2>7. Disclaimers</h2>
      <p>
        The platform is provided &quot;as is&quot; without any warranty. Leaderboard standings are based solely on paid
        votes and do not constitute any official assessment, ranking, or endorsement of any country.
      </p>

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
        <a href="mailto:legal@ratemycountry.lol">legal@ratemycountry.lol</a>.
      </p>
    </main>
  );
}
