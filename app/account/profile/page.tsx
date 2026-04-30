import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { toPublicUser } from "@/lib/db/users";
import { ProfileForm } from "@/components/account/ProfileForm";

export const metadata = { title: "Profile" };

export default function ProfilePage() {
  const user = getCurrentUser();
  if (!user) redirect("/login?next=/account/profile");

  return (
    <div className="p-6 lg:p-10 max-w-2xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="text-zinc-400 mt-1">Update how you appear across Lumina.</p>
      </header>
      <div className="card">
        <ProfileForm initial={toPublicUser(user)} />
      </div>
    </div>
  );
}
