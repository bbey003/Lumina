import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { SettingsClient } from "@/components/account/SettingsClient";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  const user = getCurrentUser();
  if (!user) redirect("/login?next=/account/settings");
  return (
    <div className="p-6 lg:p-10 max-w-3xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-zinc-400 mt-1">Privacy controls, data export, and account deletion.</p>
      </header>
      <SettingsClient />
    </div>
  );
}
