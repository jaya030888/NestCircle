import { requireSession } from "@/lib/auth/session";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import { PropertyRepository } from "@/modules/properties/repository";
import {
  propertyFilterSchema,
  propertyInputSchema,
} from "@/modules/properties/schemas";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const rawParams: Record<string, string> = {};
    url.searchParams.forEach((value, key) => {
      if (value !== "") rawParams[key] = value;
    });

    const filter = propertyFilterSchema.parse(rawParams);
    const repo = new PropertyRepository();
    const result = await repo.list(filter);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    const role = session.profile?.role;
    const secondary = session.profile?.secondary_roles ?? [];
    const canList =
      role === "property_owner" ||
      role === "property_broker" ||
      secondary.includes("property_owner") ||
      secondary.includes("property_broker");

    if (!canList) {
      return fail(
        "Only property owners or brokers can create listings. You can add this role in Settings.",
        403
      );
    }

    const input = propertyInputSchema.parse(await req.json());
    const repo = new PropertyRepository();
    const created = await repo.create(
      session.userId,
      session.profile?.full_name ?? "Owner",
      input
    );
    return ok(created, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
