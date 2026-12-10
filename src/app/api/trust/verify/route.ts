import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { simulatedVerificationSchema, TrustService } from "@/modules/trust/service";

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const body = simulatedVerificationSchema.parse(await req.json());
    const service = new TrustService();
    const updated = service.runSimulatedVerification(
      session.userId,
      body.type,
      body.label
    );
    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
