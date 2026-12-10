import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { TrustService } from "@/modules/trust/service";

export async function GET() {
  try {
    const session = await requireSession();
    const service = new TrustService();
    return ok({
      verification: service.getVerification(session.userId),
      checkIns: service.listCheckIns(session.userId),
      references: service.listReferencesForUser(session.userId),
      blockedIds: service.listBlockedIds(session.userId),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
