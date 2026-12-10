import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import { MessagingService } from "@/modules/messaging/service";

const sendMessageSchema = z.object({
  conversationId: z.string().min(1),
  content: z.string().min(1).max(1500),
});

export async function GET(req: Request) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const conversationId = url.searchParams.get("conversationId");
    if (!conversationId) return fail("conversationId is required", 400);

    const service = new MessagingService();
    return ok(service.listMessages(conversationId, session.userId));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const { conversationId, content } = sendMessageSchema.parse(await req.json());
    const service = new MessagingService();
    return ok(service.sendMessage(conversationId, session.userId, content), 201);
  } catch (err) {
    return handleApiError(err);
  }
}
