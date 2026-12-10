import { requireSession } from "@/lib/auth/session";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import { PropertyRepository } from "@/modules/properties/repository";
import { propertyInputSchema } from "@/modules/properties/schemas";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const repo = new PropertyRepository();
    const property = await repo.getById(id);
    if (!property) return fail("Property not found", 404);
    return ok(property);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const input = propertyInputSchema.partial().parse(await req.json());
    const repo = new PropertyRepository();
    const updated = await repo.update(id, session.userId, input);
    return ok(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    const repo = new PropertyRepository();
    await repo.remove(id, session.userId);
    return ok({ deleted: true });
  } catch (err) {
    return handleApiError(err);
  }
}
