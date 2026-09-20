import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connectDb } from "@/lib/mongodb";
import { getSessionUserId, SESSION_COOKIE } from "@/lib/session";
import User from "@/models/User";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = await getSessionUserId(token);
  if (!userId) redirect("/login");
  await connectDb();
  const user = await User.findById(userId).select("email role").lean();
  const configuredAdmins = new Set((process.env.ADMIN_EMAILS ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
  if (!user || (user.role !== "admin" && !configuredAdmins.has(user.email))) redirect("/");
  return children;
}
