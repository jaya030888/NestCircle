import { requireSession } from "@/lib/auth/session";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import { ProfileRepository } from "@/modules/profiles/repository";
import { sanitizePublicProfile } from "@/modules/profiles/service";
import { PropertyRepository } from "@/modules/properties/repository";
import { CombinedRecommendationService } from "@/modules/recommendations/combined-recommendation.service";
import { TrustService } from "@/modules/trust/service";

export async function GET() {
  try {
    const session = await requireSession();
    const profileRepo = new ProfileRepository();
    const propertyRepo = new PropertyRepository();
    const trustService = new TrustService();

    const userBundle = await profileRepo.getBundleByUserId(session.userId);
    if (!userBundle) return fail("Profile not found", 404);

    const propPrefs = await profileRepo.getPropertyPreferences(session.userId);
    const blockedIds = new Set(trustService.listBlockedIds(session.userId));
    const candidates = (await profileRepo.listFlatmateBundles(session.userId)).filter(
      (c) => !blockedIds.has(c.profile.id)
    );
    const { items: properties } = await propertyRepo.list({
      listing_type: "rent",
      page: 1,
      limit: 50,
    });

    const combinedEngine = new CombinedRecommendationService();
    const recommendations = combinedEngine.generateRecommendations(
      userBundle,
      propPrefs,
      candidates,
      properties,
      { limit: 12 }
    );

    return ok(
      recommendations.map((rec) => ({
        ...rec,
        partners: rec.partners.map((p) => ({
          ...p,
          candidate: {
            ...p.candidate,
            profile: sanitizePublicProfile(p.candidate.profile, session.userId),
          },
        })),
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}
