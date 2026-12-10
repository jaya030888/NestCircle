import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { safetyReportSchema, TrustService } from "@/modules/trust/service";

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const body = safetyReportSchema.parse(await req.json());
    const service = new TrustService();
    const report = service.createSafetyReport(session.userId, body);
    return ok(report, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
