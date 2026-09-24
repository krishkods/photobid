import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDb } from "@/lib/mongodb";
import { getSessionUserId, SESSION_COOKIE } from "@/lib/session";
import User from "@/models/User";
import AdminNav from "@/components/AdminNav";

export const metadata: Metadata = {
  title: "Admin Control Center",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = await getSessionUserId(token);
  if (!userId) redirect("/login");
  await connectDb();
  const user = await User.findById(userId).select("email role").lean();
  const configuredAdmins = new Set((process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
  if (!user || (user.role !== "admin" && !configuredAdmins.has(user.email))) redirect("/");

  return (
    <div className="min-h-screen bg-[#fafafa] text-zinc-900 antialiased dark:bg-[#09090b] dark:text-zinc-100">
      <AdminNav />
      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </div>
    </div>
  );
}
