import { z } from "zod";
import { getDemoStore } from "@/lib/demo/store";
import type {
  CheckIn,
  SafetyReport,
  UserReference,
  VerificationRecord,
} from "@/types/domain";

export const simulatedVerificationSchema = z.object({
  type: z.enum(["phone", "email", "org", "id"]),
  label: z.string().min(2).max(120).optional(),
});

export const safetyReportSchema = z.object({
  target_type: z.enum(["user", "property"]),
  target_id: z.string().min(1),
  reason: z.string().min(3).max(120),
  details: z.string().max(600).optional(),
});

export const checkInSchema = z.object({
  partner_id: z.string().nullable().optional(),
  month_label: z.string().min(3).max(40),
  harmony_rating: z.number().int().min(1).max(5),
  cleanliness_rating: z.number().int().min(1).max(5),
  noise_rating: z.number().int().min(1).max(5),
  notes: z.string().max(500).optional(),
});

export const referenceSchema = z.object({
  target_user_id: z.string().min(1),
  relationship_note: z.string().min(3).max(120),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(5).max(500),
});

export class TrustService {
  getVerification(userId: string): VerificationRecord {
    const store = getDemoStore();
    let rec = store.verifications.find((v) => v.user_id === userId);
    if (!rec) {
      rec = {
        id: `ver-${userId}`,
        user_id: userId,
        phone_status: "unverified",
        email_status: "simulated_verified",
        org_status: "unverified",
        id_status: "unverified",
        is_simulated: true,
        checked_items: ["Demo Email Check"],
        notes: "Simulated verification workflow for hackathon demo.",
        updated_at: new Date().toISOString(),
      };
      store.verifications.push(rec);
    }
    return rec;
  }

  runSimulatedVerification(
    userId: string,
    type: "phone" | "email" | "org" | "id",
    label?: string
  ): VerificationRecord {
    const rec = this.getVerification(userId);
    const mapLabel: Record<typeof type, string> = {
      phone: "Demo OTP Phone Check",
      email: "Demo Email Check",
      org: label ? `Demo Org Check (${label})` : "Demo College/Workplace Check",
      id: "Demo Government ID Simulation (No real ID stored)",
    };

    if (type === "phone") rec.phone_status = "simulated_verified";
    if (type === "email") rec.email_status = "simulated_verified";
    if (type === "org") rec.org_status = "simulated_verified";
    if (type === "id") rec.id_status = "simulated_verified";

    if (!rec.checked_items.includes(mapLabel[type])) {
      rec.checked_items.push(mapLabel[type]);
    }
    rec.is_simulated = true;
    rec.updated_at = new Date().toISOString();
    return rec;
  }

  createSafetyReport(
    reporterId: string,
    input: z.infer<typeof safetyReportSchema>
  ): SafetyReport {
    const store = getDemoStore();
    const report: SafetyReport = {
      id: crypto.randomUUID(),
      reporter_id: reporterId,
      target_type: input.target_type,
      target_id: input.target_id,
      reason: input.reason,
      details: input.details ?? null,
      status: "open",
      created_at: new Date().toISOString(),
    };
    store.safetyReports.unshift(report);

    if (input.target_type === "property") {
      const prop = store.properties.find((p) => p.id === input.target_id);
      if (prop) {
        prop.report_count += 1;
        if (prop.report_count >= 2) {
          prop.verification_status = "flagged";
        }
      }
    }
    return report;
  }

  blockUser(blockerId: string, blockedId: string, reason?: string) {
    const store = getDemoStore();
    const exists = store.blockedUsers.some(
      (b) => b.blocker_id === blockerId && b.blocked_id === blockedId
    );
    if (!exists) {
      store.blockedUsers.push({ blocker_id: blockerId, blocked_id: blockedId, reason });
    }
    return { blocked: true };
  }

  listBlockedIds(blockerId: string): string[] {
    return getDemoStore()
      .blockedUsers.filter((b) => b.blocker_id === blockerId)
      .map((b) => b.blocked_id);
  }

  addCheckIn(userId: string, input: z.infer<typeof checkInSchema>): CheckIn {
    const store = getDemoStore();
    const record: CheckIn = {
      id: crypto.randomUUID(),
      user_id: userId,
      partner_id: input.partner_id ?? null,
      month_label: input.month_label,
      harmony_rating: input.harmony_rating,
      cleanliness_rating: input.cleanliness_rating,
      noise_rating: input.noise_rating,
      notes: input.notes ?? null,
      created_at: new Date().toISOString(),
    };
    store.checkIns.unshift(record);
    return record;
  }

  listCheckIns(userId: string): CheckIn[] {
    return getDemoStore().checkIns.filter(
      (c) => c.user_id === userId || c.partner_id === userId
    );
  }

  addReference(
    authorId: string,
    authorName: string,
    input: z.infer<typeof referenceSchema>
  ): UserReference {
    const store = getDemoStore();
    const ref: UserReference = {
      id: crypto.randomUUID(),
      author_id: authorId,
      author_name: authorName,
      target_user_id: input.target_user_id,
      relationship_note: input.relationship_note,
      rating: input.rating,
      comment: input.comment,
      created_at: new Date().toISOString(),
    };
    store.references.unshift(ref);
    return ref;
  }

  listReferencesForUser(targetUserId: string): UserReference[] {
    return getDemoStore().references.filter(
      (r) => r.target_user_id === targetUserId
    );
  }
}
