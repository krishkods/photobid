import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Create an Account",
  description: "Join PhotoBid today. Upload your visuals, link your social profile, and compete for the global billboard spotlight.",
  robots: {
    index: false,
    follow: false,
  },
};
export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; email?: string }>;
}) {
  const { next, error, email } = await searchParams;
  return <AuthForm mode="signup" nextPath={next} initialError={error} initialEmail={email} />;
}
