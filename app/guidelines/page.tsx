import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Voting Guidelines",
  description: "How to vote on RateMyCountry.lol — step-by-step guide.",
};

export default function GuidelinesPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16 prose prose-invert">
      <h1>Voting Guidelines</h1>
      <p className="text-sm text-zinc-500">Last updated: November 2026</p>

      <p>
        These guidelines explain how the RateMyCountry.lol voting system works and how to get the most out of the
        experience.
      </p>

      <div className="my-6 rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-900 dark:text-amber-200">
        <strong>⚠️ Entertainment Project Notice:</strong> RateMyCountry.lol is an independent novelty project created for fun and friendly community competition. It is not affiliated with any government, embassy, or official international entity.
      </div>

      <h2>How Voting Works</h2>
      <ol>
        <li>
          <strong>Select your country</strong> — Use the Official Voting Station at the top of the homepage to pick
          your country by name, ISO code, or region.
        </li>
        <li>
          <strong>Enter your credentials</strong> — Optionally add your name and official title (Citizen, Ambassador,
          Delegate, etc.) to personalise your Ballot Certificate.
        </li>
        <li>
          <strong>Cast your ballot</strong> — Click &quot;Cast Official Ballot — Pay $1 ↗&quot;. You will be taken to a
          secure Dodo Payments checkout page. The total charge is exactly <strong>$1.00</strong> with no added platform fees.
        </li>
        <li>
          <strong>Confirmation</strong> — After payment, your vote is instantly registered and your country&apos;s rank
          on the leaderboard updates in real time. You will receive a Ballot Certificate you can share.
        </li>
      </ol>

      <h2>Vote Limits</h2>
      <p>
        There is no hard limit on how many times you may vote, but each vote requires a separate $1.00 payment.
        Automated or scripted voting is prohibited and will result in vote invalidation without refund.
      </p>

      <h2>Leaderboard Rankings</h2>
      <p>
        Countries are ranked purely by the total number of confirmed votes received. The leaderboard updates live as
        new payments are confirmed by Dodo Payments.
      </p>

      <h2>Ballot Certificate</h2>
      <p>
        After voting, you receive a shareable Ballot Certificate showing your name, title, chosen country, flag, and
        vote timestamp. Share it on social media to encourage others to vote for your country!
      </p>

      <h2>Refunds</h2>
      <p>
        Votes are non-refundable once registered on the leaderboard. If a payment was processed but your vote was not
        recorded, contact us at{" "}
        <a href="mailto:krishkhare91@gmail.com">krishkhare91@gmail.com</a> within 7 days.
      </p>

      <h2>Need Help?</h2>
      <p>
        Email us at{" "}
        <a href="mailto:krishkhare91@gmail.com">krishkhare91@gmail.com</a>.
      </p>
    </main>
  );
}
