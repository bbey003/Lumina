"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

export function SettingsClient() {
  const router = useRouter();
  const toast = useToast();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function downloadData() {
    window.location.href = "/api/gdpr/export-data";
    toast.success("Your data export is downloading…");
  }

  async function deleteAccount() {
    setDeleting(true);
    try {
      const res = await fetch("/api/gdpr/delete-data", { method: "POST" });
      if (!res.ok) throw new Error();
      toast.success("Account deletion requested.");
      router.push("/");
    } catch {
      toast.error("Could not process deletion. Please contact support.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="card">
        <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
          <Download className="w-4 h-4" /> Export your data
        </h2>
        <p className="text-sm text-zinc-400 mb-4">
          Download a JSON archive containing your profile, subscriptions, invoices, notifications, and consent records.
          You can request this anytime under GDPR Article 20.
        </p>
        <Button variant="secondary" onClick={downloadData}>
          Download data export
        </Button>
      </section>

      <section className="card border-red-500/30">
        <h2 className="text-lg font-semibold mb-2 text-red-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" /> Danger zone
        </h2>
        <p className="text-sm text-zinc-400 mb-4">
          Deleting your account anonymises your personal information immediately and removes all data within 30 days.
          This action cannot be undone.
        </p>
        {!confirmingDelete ? (
          <Button variant="danger" onClick={() => setConfirmingDelete(true)}>
            <Trash2 className="w-4 h-4" /> Delete my account
          </Button>
        ) : (
          <div className="bg-red-500/5 border border-red-500/20 rounded-lg p-4 space-y-3">
            <p className="text-sm text-red-200">
              Are you absolutely sure? This will sign you out and permanently anonymise your data.
            </p>
            <div className="flex gap-2">
              <Button variant="danger" loading={deleting} onClick={deleteAccount}>
                Yes, delete everything
              </Button>
              <Button variant="ghost" onClick={() => setConfirmingDelete(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </section>

      <section className="card">
        <h2 className="text-lg font-semibold mb-2">Cookie preferences</h2>
        <p className="text-sm text-zinc-400 mb-4">
          Manage your cookie consent at any time by clicking the link in the page footer or by clearing your browser
          storage and reloading.
        </p>
        <button
          onClick={() => {
            window.localStorage.removeItem("lumina-consent");
            window.location.reload();
          }}
          className="btn-secondary"
        >
          Reopen cookie banner
        </button>
      </section>
    </div>
  );
}
