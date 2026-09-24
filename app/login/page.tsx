import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Log In",
  description: "Log in to PhotoBid to manage your posts, place bids, and track your billboard spotlight.",
  robots: {
    index: false,
    follow: false,
  },
};
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; email?: string }>;
}) {
  const { next, error, email } = await searchParams;
  return <AuthForm mode="login" nextPath={next} initialError={error} initialEmail={email} />;
}
