import { requireSession } from "@/lib/auth/session";
import { getDemoStore } from "@/lib/demo/store";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { MessagingService } from "@/modules/messaging/service";
import { sanitizePublicProfile } from "@/modules/profiles/service";

export async function GET() {
  try {
    const session = await requireSession();
    const service = new MessagingService();
    const store = getDemoStore();

    const connections = service.listConnections(session.userId);
    const conversations = service.listConversations(session.userId);

    const participantMap: Record<
      string,
      { id: string; full_name: string; occupation: string | null; role: string }
    > = {};

    for (const p of store.profiles) {
      const safe = sanitizePublicProfile(p, session.userId);
      participantMap[p.id] = {
        id: safe.id,
        full_name: safe.full_name,
        occupation: safe.occupation,
        role: safe.role,
      };
    }

    return ok({ connections, conversations, participantMap });
  } catch (err) {
    return handleApiError(err);
  }
}
