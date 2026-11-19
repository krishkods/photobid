import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description: "Community guidelines for RateMyCountry.lol — keep the voting fair and respectful.",
};

export default function CommunityGuidelinesPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16 prose prose-invert">
      <h1>Community Guidelines</h1>
      <p className="text-sm text-zinc-500">Last updated: November 2026</p>

      <p>
        RateMyCountry.lol is a global platform that invites people from every nation to participate in a fun,
        competitive leaderboard. To keep the experience fair, inclusive, and positive for everyone, we ask all
        participants to follow these guidelines.
      </p>

      <h2>1. Vote Fairly</h2>
      <p>
        Each vote must be cast manually by a real human being through the official voting station. Automated tools,
        bots, scripts, or bulk-purchasing schemes are strictly prohibited. Accounts or IP addresses found engaging in
        automated voting will have their votes invalidated without refund.
      </p>

      <h2>2. Be Respectful</h2>
      <p>
        Healthy national pride is welcome — mockery, hatred, or discrimination toward any country, culture, ethnicity,
        or group of people is not. Any user found using the platform to spread hate speech or harmful content will be
        permanently banned from voting.
      </p>

      <h2>3. No Fraud</h2>
      <p>
        Using stolen, unauthorised, or fraudulent payment methods is illegal and will result in immediate vote
        cancellation, a ban, and referral to relevant law-enforcement authorities.
      </p>

      <h2>4. No Manipulation</h2>
      <p>
        Coordinated vote manipulation — including vote-buying rings, referral abuse, or social campaigns that
        incentivise others to pay for votes on your behalf using deceptive means — is prohibited. Healthy public
        campaigns encouraging genuine voluntary voting are fine.
      </p>

      <h2>5. Accurate Information</h2>
      <p>
        When filling in your voter name and title, provide accurate information. Impersonating public officials,
        diplomats, or government representatives is prohibited.
      </p>

      <h2>6. Enforcement</h2>
      <p>
        We reserve the right to remove votes, invalidate payments (without refund), and restrict access to the
        platform for any user who violates these guidelines. Decisions made by the moderation team are final.
      </p>

      <h2>7. Reporting</h2>
      <p>
        If you witness abuse, fraud, or violations of these guidelines, please report them to{" "}
        <a href="mailto:report@ratemycountry.lol">report@ratemycountry.lol</a>.
      </p>
    </main>
  );
}
