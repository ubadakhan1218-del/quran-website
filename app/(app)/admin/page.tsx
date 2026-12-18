import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { StudioHeader } from "@/components/studio/StudioHeader";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  return (
    <div className="page-enter mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
      <StudioHeader
        icon="shield"
        eyebrow="Control room"
        title="Admin dashboard"
        body="Users, plans, AI usage, latency, errors and feedback — everything the platform knows, in one place."
        right={<span className="chip">Admin only</span>}
      />
      <AdminDashboard />
    </div>
  );
}
