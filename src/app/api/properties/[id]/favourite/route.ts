import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { PropertyRepository } from "@/modules/properties/repository";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const repo = new PropertyRepository();
    const isFavourite = await repo.toggleFavourite(session.userId, id);
    return ok({ isFavourite });
  } catch (err) {
    return handleApiError(err);
  }
}
