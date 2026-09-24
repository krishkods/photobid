import type { Metadata } from "next";
import ProfileForm from "@/components/ProfileForm";

export const metadata: Metadata = {
  title: "Profile & Dashboard",
  description: "Manage your published posts, bids, and profile settings on PhotoBid.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfilePage() {
  return <ProfileForm />;
}
