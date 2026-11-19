import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Report an Issue",
  description: "Report abuse, fraud, or policy violations on RateMyCountry.lol.",
};

export default function ReportPage() {
  return (
    <main className="max-w-3xl mx-auto px-6 py-16 prose prose-invert">
      <h1>Report an Issue</h1>

      <p>
        If you have witnessed abuse, fraud, vote manipulation, inappropriate voter names/titles, or any other
        violations of our policies on <strong>RateMyCountry.lol</strong>, please let us know.
      </p>

      <h2>How to Report</h2>
      <p>
        Send an email to{" "}
        <a href="mailto:report@ratemycountry.lol">report@ratemycountry.lol</a> with the following information:
      </p>
      <ul>
        <li>A description of the issue</li>
        <li>The country or voter name/title involved (if applicable)</li>
        <li>Any relevant screenshots or evidence</li>
        <li>Your contact email (optional, but helpful if we need to follow up)</li>
      </ul>

      <h2>Payment Issues</h2>
      <p>
        If you were charged but your vote was not registered, email{" "}
        <a href="mailto:support@ratemycountry.lol">support@ratemycountry.lol</a> with your payment reference number.
        We will investigate within 2 business days.
      </p>

      <h2>Response Time</h2>
      <p>We aim to review all reports within 48 hours. Severe violations (fraud, hate speech) are prioritised.</p>
    </main>
  );
}
