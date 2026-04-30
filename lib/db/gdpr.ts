import { store, uid, now } from "./store";
import type { ConsentRecord, DataDeletionRequest } from "../types";

export const consentRepo = {
  record(input: Omit<ConsentRecord, "id">): ConsentRecord {
    const rec: ConsentRecord = { id: uid(), ...input };
    store.consentRecords.push(rec);
    return rec;
  },

  listForUser(userId: string): ConsentRecord[] {
    return store.consentRecords.filter((c) => c.user_id === userId);
  },
};

export const deletionRepo = {
  create(userId: string, scope = "all_pii"): DataDeletionRequest {
    const req: DataDeletionRequest = {
      id: uid(),
      user_id: userId,
      requested_at: now(),
      completed_at: null,
      status: "pending",
      deletion_scope: scope,
    };
    store.dataDeletionRequests.push(req);
    return req;
  },

  markCompleted(id: string): void {
    const req = store.dataDeletionRequests.find((r) => r.id === id);
    if (req) {
      req.status = "completed";
      req.completed_at = now();
    }
  },

  pendingForUser(userId: string): DataDeletionRequest | null {
    return store.dataDeletionRequests.find((r) => r.user_id === userId && r.status !== "completed") ?? null;
  },
};
