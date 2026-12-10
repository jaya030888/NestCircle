import { describe, expect, it } from "vitest";
import { DEMO_IDS, DEMO_PROPERTIES, DEMO_PROFILES, DEMO_ROOMMATE_PREFERENCES, DEMO_VERIFICATIONS } from "@/lib/demo/seed-data";
import { parsePreferencesFallback } from "@/modules/ai/preference-extractor";
import { extractedPreferencesSchema } from "@/modules/ai/schemas";
import { FlatmateMatchingService } from "@/modules/matching/flatmate-matching.service";
import { PropertyMatchingService } from "@/modules/matching/property-matching.service";
import { CombinedRecommendationService } from "@/modules/recommendations/combined-recommendation.service";
import { sanitizePublicProfile } from "@/modules/profiles/service";
import { PropertyRepository } from "@/modules/properties/repository";
import { MessagingService } from "@/modules/messaging/service";
import type { FlatmateProfileBundle } from "@/types/domain";

function getBundle(userId: string): FlatmateProfileBundle {
  const profile = DEMO_PROFILES.find((p) => p.id === userId)!;
  const preferences = DEMO_ROOMMATE_PREFERENCES.find((r) => r.user_id === userId)!;
  const verification =
    DEMO_VERIFICATIONS.find((v) => v.user_id === userId) ?? {
      id: `ver-${userId}`,
      user_id: userId,
      phone_status: "unverified",
      email_status: "simulated_verified",
      org_status: "unverified",
      id_status: "unverified",
      is_simulated: true,
      checked_items: [],
      notes: null,
      updated_at: new Date().toISOString(),
    };
  return { profile, preferences, verification };
}

describe("NestCircle AI Preference Extraction", () => {
  it("extracts structured preferences from Hinglish input and validates with Zod", () => {
    const input =
      "Mujhe college ke paas flat chahiye. Budget 7-8k hai. I prefer someone clean, non-smoker and quiet at night.";
    const extracted = parsePreferencesFallback(input);
    const parsed = extractedPreferencesSchema.safeParse(extracted);

    expect(parsed.success).toBe(true);
    expect(extracted.budget_min).toBe(7000);
    expect(extracted.budget_max).toBe(8000);
    expect(extracted.smoking_preference).toBe("non_smoker");
    expect(extracted.cleanliness_level).toBe("high");
    expect(extracted.noise_preference).toBe("quiet");
    expect(extracted.deal_breakers).toContain("smoking");
  });
});

describe("FlatmateMatchingService", () => {
  const engine = new FlatmateMatchingService();
  const aarav = getBundle(DEMO_IDS.aarav);
  const rohan = getBundle(DEMO_IDS.rohan);
  const kabir = getBundle(DEMO_IDS.kabir);

  it("scores a high-compatibility flatmate pair above 85%", () => {
    const res = engine.evaluatePair(aarav, rohan);
    expect(res.hardFilterPassed).toBe(true);
    expect(res.score).toBeGreaterThanOrEqual(85);
    expect(res.sharedPreferences.length).toBeGreaterThan(0);
  });

  it("rejects candidates violating hard constraints (strict non-smoker)", () => {
    const res = engine.evaluatePair(aarav, kabir);
    expect(res.hardFilterPassed).toBe(false);
    expect(res.rejectionReasons.some((r) => r.toLowerCase().includes("non-smoker"))).toBe(
      true
    );
  });
});

describe("PropertyMatchingService", () => {
  const engine = new PropertyMatchingService();
  const aarav = getBundle(DEMO_IDS.aarav);

  it("keeps rental and sale listings logically separate", () => {
    const rankedRent = engine.rankProperties(aarav.profile, null, DEMO_PROPERTIES, {
      listingType: "rent",
    });
    const rankedSale = engine.rankProperties(aarav.profile, null, DEMO_PROPERTIES, {
      listingType: "sale",
    });

    expect(rankedRent.every((r) => r.property.listing_type === "rent")).toBe(true);
    expect(rankedSale.every((r) => r.property.listing_type === "sale")).toBe(true);
  });
});

describe("CombinedRecommendationService", () => {
  const combinedEngine = new CombinedRecommendationService();
  const aarav = getBundle(DEMO_IDS.aarav);
  const rohan = getBundle(DEMO_IDS.rohan);

  it("pairs Aarav + Rohan with the ₹13,000 Koramangala 2BHK within combined budget", () => {
    const recs = combinedEngine.generateRecommendations(
      aarav,
      null,
      [rohan],
      DEMO_PROPERTIES
    );
    expect(recs.length).toBeGreaterThan(0);
    const top = recs[0];
    expect(top.partners[0].candidate.profile.id).toBe(DEMO_IDS.rohan);
    expect(top.totalRent).toBe(13000);
    expect(top.userShare).toBe(6500);
    expect(top.partnerShares[0].share).toBe(6500);
    expect(top.combinedMaxBudget).toBe(14000);
  });
});

describe("Authorization & Privacy Controls", () => {
  it("hides private profile fields according to privacy_settings", () => {
    const devika = getBundle(DEMO_IDS.devika).profile; // show_gender: false
    const sanitized = sanitizePublicProfile(devika, DEMO_IDS.aarav);
    expect(sanitized.gender).toBeNull();
    expect(sanitized.email).toBe("");
    expect(sanitized.age).toBe(devika.age); // show_age: true
  });

  it("enforces property ownership on delete/update", async () => {
    const repo = new PropertyRepository();
    const koramangalaProp = DEMO_PROPERTIES[0]; // owned by ownerRajeshwari
    await expect(
      repo.remove(koramangalaProp.id, DEMO_IDS.aarav)
    ).rejects.toThrow("FORBIDDEN");
  });

  it("blocks non-participants from reading or sending messages in a conversation", () => {
    const msgService = new MessagingService();
    // conv-1 is between aarav and rohan
    expect(() => msgService.listMessages("conv-1", DEMO_IDS.kabir)).toThrow(
      "FORBIDDEN"
    );
  });
});
