import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { MessagingService } from "@/modules/messaging/service";

const convSchema = z.object({
  otherUserId: z.string().min(1),
  propertyId: z.string().nullable().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const { otherUserId, propertyId } = convSchema.parse(await req.json());
    const service = new MessagingService();
    const conv = service.getOrCreateConversation(
      session.userId,
      otherUserId,
      propertyId ?? null
    );
    return ok(conv, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
