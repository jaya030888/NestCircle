import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { TrustService } from "@/modules/trust/service";

const blockSchema = z.object({
  blockedId: z.string().min(1),
  reason: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const { blockedId, reason } = blockSchema.parse(await req.json());
    const service = new TrustService();
    return ok(service.blockUser(session.userId, blockedId, reason));
  } catch (err) {
    return handleApiError(err);
  }
}
