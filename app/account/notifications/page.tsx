import { NotificationsList } from "@/components/account/NotificationsList";
import { NotificationPreferences } from "@/components/account/NotificationPreferences";

export const metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <div className="p-6 lg:p-10 max-w-3xl">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
        <p className="text-zinc-400 mt-1">Stay on top of activity across your account.</p>
      </header>

      <section className="mb-12">
        <h2 className="text-lg font-semibold mb-4">Recent</h2>
        <NotificationsList />
      </section>

      <section>
        <h2 className="text-lg font-semibold mb-4">Preferences</h2>
        <p className="text-sm text-zinc-400 mb-4">
          Choose how you want to be notified for each activity type.
        </p>
        <NotificationPreferences />
      </section>
    </div>
  );
}
