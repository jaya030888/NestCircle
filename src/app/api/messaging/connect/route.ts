import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { MessagingService } from "@/modules/messaging/service";

const sendConnectSchema = z.object({
  receiverId: z.string().min(1),
  message: z.string().max(400).optional(),
});

const respondConnectSchema = z.object({
  requestId: z.string().min(1),
  status: z.enum(["accepted", "rejected"]),
});

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const { receiverId, message } = sendConnectSchema.parse(await req.json());
    const service = new MessagingService();
    return ok(
      service.sendConnectionRequest(session.userId, receiverId, message),
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireSession();
    const { requestId, status } = respondConnectSchema.parse(await req.json());
    const service = new MessagingService();
    return ok(service.respondConnectionRequest(requestId, session.userId, status));
  } catch (err) {
    return handleApiError(err);
  }
}
