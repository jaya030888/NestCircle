import { requireSession } from "@/lib/auth/session";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import { PropertyMatchingService } from "@/modules/matching/property-matching.service";
import { ProfileRepository } from "@/modules/profiles/repository";
import { PropertyRepository } from "@/modules/properties/repository";
import type { ListingType } from "@/types/domain";

export async function GET(req: Request) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const listingType =
      (url.searchParams.get("listing_type") as ListingType | null) ?? "rent";

    const profileRepo = new ProfileRepository();
    const propertyRepo = new PropertyRepository();

    const userProfile = await profileRepo.getById(session.userId);
    if (!userProfile) return fail("Profile not found", 404);

    const propPrefs = await profileRepo.getPropertyPreferences(session.userId);
    const { items: properties } = await propertyRepo.list({
      listing_type: listingType,
      page: 1,
      limit: 50,
    });

    const engine = new PropertyMatchingService();
    const ranked = engine.rankProperties(userProfile, propPrefs, properties, {
      listingType,
    });

    return ok(ranked);
  } catch (err) {
    return handleApiError(err);
  }
}
