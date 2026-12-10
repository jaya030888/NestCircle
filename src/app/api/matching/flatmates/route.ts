import { requireSession } from "@/lib/auth/session";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import { FlatmateMatchingService } from "@/modules/matching/flatmate-matching.service";
import { ProfileRepository } from "@/modules/profiles/repository";
import { sanitizePublicProfile } from "@/modules/profiles/service";
import { TrustService } from "@/modules/trust/service";

export async function GET(req: Request) {
  try {
    const session = await requireSession();
    const url = new URL(req.url);
    const includeRejected = url.searchParams.get("includeRejected") === "true";

    const profileRepo = new ProfileRepository();
    const trustService = new TrustService();
    const userBundle = await profileRepo.getBundleByUserId(session.userId);
    if (!userBundle) return fail("Profile not found", 404);

    const blockedIds = new Set(trustService.listBlockedIds(session.userId));
    const candidates = (await profileRepo.listFlatmateBundles(session.userId)).filter(
      (c) => !blockedIds.has(c.profile.id)
    );

    const engine = new FlatmateMatchingService();
    const matches = engine.rankMatches(userBundle, candidates, {
      includeRejected,
    });

    return ok(
      matches.map((m) => ({
        ...m,
        candidate: {
          ...m.candidate,
          profile: sanitizePublicProfile(m.candidate.profile, session.userId),
        },
      }))
    );
  } catch (err) {
    return handleApiError(err);
  }
}
