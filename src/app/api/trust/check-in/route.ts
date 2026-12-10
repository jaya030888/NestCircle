import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { checkInSchema, TrustService } from "@/modules/trust/service";

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const body = checkInSchema.parse(await req.json());
    const service = new TrustService();
    return ok(service.addCheckIn(session.userId, body), 201);
  } catch (err) {
    return handleApiError(err);
  }
}
