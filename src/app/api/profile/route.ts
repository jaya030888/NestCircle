import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { handleApiError, ok } from "@/lib/utils/api-response";
import { ProfileRepository } from "@/modules/profiles/repository";
import {
  profileUpdateSchema,
  propertyPreferencesSchema,
  roommatePreferencesSchema,
} from "@/modules/profiles/schemas";

const patchPayloadSchema = z.object({
  profile: profileUpdateSchema.partial().optional(),
  roommatePreferences: roommatePreferencesSchema.optional(),
  propertyPreferences: propertyPreferencesSchema.optional(),
});

export async function GET() {
  try {
    const session = await requireSession();
    const repo = new ProfileRepository();
    const profile = await repo.getById(session.userId);
    const roommatePreferences = await repo.getRoommatePreferences(session.userId);
    const propertyPreferences = await repo.getPropertyPreferences(session.userId);
    return ok({ profile, roommatePreferences, propertyPreferences });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireSession();
    const body = patchPayloadSchema.parse(await req.json());
    const repo = new ProfileRepository();

    let profile = await repo.getById(session.userId);
    if (body.profile && profile) {
      profile = await repo.updateProfile(session.userId, {
        full_name: body.profile.full_name ?? profile.full_name,
        ...body.profile,
      });
    }
    const roommatePreferences = body.roommatePreferences
      ? await repo.upsertRoommatePreferences(session.userId, body.roommatePreferences)
      : await repo.getRoommatePreferences(session.userId);

    const propertyPreferences = body.propertyPreferences
      ? await repo.upsertPropertyPreferences(session.userId, body.propertyPreferences)
      : await repo.getPropertyPreferences(session.userId);

    return ok({ profile, roommatePreferences, propertyPreferences });
  } catch (err) {
    return handleApiError(err);
  }
}
