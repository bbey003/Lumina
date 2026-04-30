"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { Ban, CheckCircle2, Trash2, AlertTriangle } from "lucide-react";
import type { PublicUser } from "@/lib/types";

export function AdminUserActions({
  user,
  canDelete,
}: {
  user: PublicUser;
  canDelete: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [statusModal, setStatusModal] = useState<"suspend" | "activate" | null>(null);
  const [deleteModal, setDeleteModal] = useState(false);
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);

  async function changeStatus(newStatus: "active" | "suspended") {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/status`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: newStatus, reason: reason || undefined }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not update status.");
        return;
      }
      toast.success(`User ${newStatus === "suspended" ? "suspended" : "reactivated"}.`);
      setStatusModal(null);
      setReason("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function onDelete() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error ?? "Could not delete user.");
        return;
      }
      toast.success("User deleted.");
      router.push("/admin/users");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {user.status === "active" ? (
          <Button variant="secondary" onClick={() => setStatusModal("suspend")}>
            <Ban className="w-4 h-4" /> Suspend
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setStatusModal("activate")}>
            <CheckCircle2 className="w-4 h-4" /> Reactivate
          </Button>
        )}
        {canDelete && (
          <Button variant="danger" onClick={() => setDeleteModal(true)}>
            <Trash2 className="w-4 h-4" /> Delete
          </Button>
        )}
      </div>

      <Modal
        open={statusModal !== null}
        onClose={() => setStatusModal(null)}
        title={statusModal === "suspend" ? "Suspend user" : "Reactivate user"}
      >
        <div className="space-y-4">
          <p className="text-sm text-zinc-400">
            {statusModal === "suspend"
              ? `This will sign ${user.display_name} out and prevent them from signing back in.`
              : `${user.display_name} will be able to sign back in immediately.`}
          </p>
          <Textarea
            label="Reason (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Internal note for the audit log"
            rows={3}
          />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setStatusModal(null)}>
              Cancel
            </Button>
            <Button
              variant={statusModal === "suspend" ? "danger" : "primary"}
              loading={loading}
              onClick={() => changeStatus(statusModal === "suspend" ? "suspended" : "active")}
            >
              Confirm
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={deleteModal} onClose={() => setDeleteModal(false)} title="Delete user">
        <div className="space-y-4">
          <div className="bg-red-500/5 border border-red-500/30 rounded-lg p-4 flex gap-3">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="text-red-200 font-medium">This cannot be undone.</p>
              <p className="text-zinc-400 mt-1">
                All sessions, data, and history for {user.display_name} will be removed.
              </p>
            </div>
          </div>
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setDeleteModal(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={loading} onClick={onDelete}>
              Delete permanently
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
