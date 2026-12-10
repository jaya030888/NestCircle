import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { referenceSchema, TrustService } from "@/modules/trust/service";

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const body = referenceSchema.parse(await req.json());
    const service = new TrustService();
    return ok(
      service.addReference(
        session.userId,
        session.profile?.full_name ?? "NestCircle Member",
        body
      ),
      201
    );
  } catch (err) {
    return handleApiError(err);
  }
}
