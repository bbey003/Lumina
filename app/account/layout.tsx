import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { DashboardSidebar } from "@/components/layout/DashboardSidebar";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = getCurrentUser();
  if (!user) redirect("/login?next=/account/profile");

  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr] min-h-screen">
      <DashboardSidebar />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
