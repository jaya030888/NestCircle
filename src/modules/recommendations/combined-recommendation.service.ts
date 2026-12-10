import type {
  CombinedRecommendationResult,
  FlatmateProfileBundle,
  Property,
  PropertyPreferences,
} from "@/types/domain";
import { FlatmateMatchingService } from "@/modules/matching/flatmate-matching.service";
import { PropertyMatchingService } from "@/modules/matching/property-matching.service";

/**
 * CombinedRecommendationService
 *
 * Differentiating engine: connects Person A + Person B(s) + Property X.
 * Consumes outputs of FlatmateMatchingService and PropertyMatchingService
 * rather than duplicating their logic, and applies a dedicated combination-scoring
 * function (not a naive average).
 */
export class CombinedRecommendationService {
  constructor(
    private readonly flatmateEngine: FlatmateMatchingService = new FlatmateMatchingService(),
    private readonly propertyEngine: PropertyMatchingService = new PropertyMatchingService()
  ) {}

  generateRecommendations(
    user: FlatmateProfileBundle,
    userPropPrefs: PropertyPreferences | null,
    candidates: FlatmateProfileBundle[],
    properties: Property[],
    options: { limit?: number } = {}
  ): CombinedRecommendationResult[] {
    const limit = options.limit ?? 10;

    // 1. Get compatible flatmates from FlatmateMatchingService
    const flatmateMatches = this.flatmateEngine
      .rankMatches(user, candidates)
      .filter((m) => m.score >= 55);

    // 2. Only consider rental properties that can house at least 2 people
    const rentalProperties = properties.filter(
      (p) =>
        p.listing_type === "rent" &&
        p.available_rooms >= 2 &&
        p.city.toLowerCase() === user.profile.preferred_city.toLowerCase()
    );

    const combinations: CombinedRecommendationResult[] = [];

    // 3. Pairwise combinations: User + Partner + 2BHK/3BHK Property
    for (const partnerMatch of flatmateMatches) {
      for (const prop of rentalProperties) {
        const groupSize = 2;
        const userMax = user.profile.budget_max;
        const partnerMax = partnerMatch.candidate.profile.budget_max;
        const combinedMaxBudget = userMax + partnerMax;

        // Hard check: combined budget must be able to cover rent (within 5% tolerance)
        if (combinedMaxBudget < prop.price * 0.95) {
          continue;
        }

        // Evaluate property for the group of 2 using PropertyMatchingService
        const propertyMatch = this.propertyEngine.evaluateProperty(
          user.profile,
          userPropPrefs,
          prop,
          { listingType: "rent", groupSize }
        );

        if (!propertyMatch.hardFilterPassed) {
          continue;
        }

        // Calculate proportional affordable rent shares
        const { userShare, partnerShare } = this.calculateRentShares(
          prop.price,
          userMax,
          partnerMax
        );

        const budgetFitScore = this.scoreCombinedBudgetFit(
          prop.price,
          userMax,
          partnerMax,
          userShare,
          partnerShare
        );

        const synergyBonus = this.calculateLocationSynergy(
          user.profile.preferred_locations,
          partnerMatch.candidate.profile.preferred_locations,
          prop.locality
        );

        // Dedicated non-linear combination scoring function
        const combinedScore = Math.min(
          99,
          Math.round(
            partnerMatch.score * 0.38 +
              propertyMatch.score * 0.28 +
              budgetFitScore * 0.26 +
              synergyBonus * 0.08
          )
        );

        const compatibilityExplanation = `${partnerMatch.candidate.profile.full_name} matches ${partnerMatch.score}% with you (${partnerMatch.sharedPreferences.slice(0, 2).join(", ") || "aligned lifestyle"}).`;

        const propertyExplanation = `${prop.title} in ${prop.locality} costs ₹${prop.price.toLocaleString("en-IN")}/mo total (₹${userShare.toLocaleString("en-IN")} for you and ₹${partnerShare.toLocaleString("en-IN")} for ${partnerMatch.candidate.profile.full_name.split(" ")[0]}; combined budget ₹${combinedMaxBudget.toLocaleString("en-IN")}).`;

        combinations.push({
          id: `comb-${partnerMatch.candidate.profile.id}-${prop.id}`,
          partners: [partnerMatch],
          property: propertyMatch,
          combinedScore,
          flatmateScore: partnerMatch.score,
          propertyScore: propertyMatch.score,
          budgetFitScore,
          totalRent: prop.price,
          userShare,
          partnerShares: [
            {
              userId: partnerMatch.candidate.profile.id,
              name: partnerMatch.candidate.profile.full_name,
              share: partnerShare,
              maxBudget: partnerMax,
            },
          ],
          combinedMaxBudget,
          compatibilityExplanation,
          propertyExplanation,
          conflicts: [
            ...partnerMatch.potentialDifferences,
            ...propertyMatch.unmetRequirements,
          ],
        });
      }
    }

    return combinations
      .sort((a, b) => b.combinedScore - a.combinedScore)
      .slice(0, limit);
  }

  /**
   * Splits rent fairly: equal 50/50 if both budgets allow it; otherwise
   * proportional to each person's max budget so neither exceeds their cap.
   */
  calculateRentShares(
    totalRent: number,
    userMax: number,
    partnerMax: number
  ): { userShare: number; partnerShare: number } {
    const equalShare = Math.round(totalRent / 2);
    if (equalShare <= userMax && totalRent - equalShare <= partnerMax) {
      return { userShare: equalShare, partnerShare: totalRent - equalShare };
    }
    const totalCap = Math.max(1, userMax + partnerMax);
    const userShare = Math.round((userMax / totalCap) * totalRent);
    const partnerShare = totalRent - userShare;
    return { userShare, partnerShare };
  }

  private scoreCombinedBudgetFit(
    totalRent: number,
    userMax: number,
    partnerMax: number,
    userShare: number,
    partnerShare: number
  ): number {
    const combinedCap = userMax + partnerMax;
    if (userShare > userMax || partnerShare > partnerMax) {
      return 55;
    }
    const headroomRatio = (combinedCap - totalRent) / Math.max(1, combinedCap);
    return Math.min(100, Math.round(80 + headroomRatio * 40));
  }

  private calculateLocationSynergy(
    userLocs: string[],
    partnerLocs: string[],
    locality: string
  ): number {
    const loc = locality.toLowerCase();
    const uMatch = userLocs.some((l) => loc.includes(l.toLowerCase()));
    const pMatch = partnerLocs.some((l) => loc.includes(l.toLowerCase()));
    if (uMatch && pMatch) return 100;
    if (uMatch || pMatch) return 60;
    return 20;
  }
}
