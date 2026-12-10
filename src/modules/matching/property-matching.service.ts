import type {
  ListingType,
  Property,
  PropertyMatchResult,
  PropertyPreferences,
  UserProfile,
} from "@/types/domain";

export interface PropertyWeights {
  budget: number;
  location: number;
  bedroomsAndOccupancy: number;
  furnishingAndAmenities: number;
  availabilityAndType: number;
}

export const DEFAULT_PROPERTY_WEIGHTS: PropertyWeights = {
  budget: 0.3,
  location: 0.25,
  bedroomsAndOccupancy: 0.15,
  furnishingAndAmenities: 0.2,
  availabilityAndType: 0.1,
};

export class PropertyMatchingService {
  private weights: PropertyWeights;

  constructor(weights: PropertyWeights = DEFAULT_PROPERTY_WEIGHTS) {
    this.weights = weights;
  }

  evaluateProperty(
    userProfile: UserProfile,
    userPropPrefs: PropertyPreferences | null,
    property: Property,
    options: { listingType?: ListingType; groupSize?: number } = {}
  ): PropertyMatchResult {
    const targetListingType =
      options.listingType ?? userPropPrefs?.listing_type ?? "rent";
    const groupSize = options.groupSize ?? 1;
    const rejectionReasons: string[] = [];

    // Keep rental and sale logically separate
    if (property.listing_type !== targetListingType) {
      rejectionReasons.push(
        `Listing is for ${property.listing_type}, not ${targetListingType}`
      );
    }

    const targetCity = userPropPrefs?.preferred_city ?? userProfile.preferred_city;
    if (property.city.toLowerCase() !== targetCity.toLowerCase()) {
      rejectionReasons.push(
        `Located in ${property.city} (preferred: ${targetCity})`
      );
    }

    if (targetListingType === "rent" && property.available_rooms < 1) {
      rejectionReasons.push("No available rooms remaining");
    }

    const userMax =
      userPropPrefs?.budget_max ?? userProfile.budget_max ?? 25000;
    const effectivePerPersonRent =
      targetListingType === "rent"
        ? Math.round(property.price / Math.max(1, groupSize))
        : property.price;

    if (targetListingType === "rent" && effectivePerPersonRent > userMax * 1.45) {
      rejectionReasons.push(
        `Estimated share ₹${effectivePerPersonRent.toLocaleString("en-IN")} exceeds max budget ₹${userMax.toLocaleString("en-IN")}`
      );
    }

    const hardFilterPassed = rejectionReasons.length === 0;

    // Weighted Scoring
    const budgetScore = this.scoreBudget(effectivePerPersonRent, userMax);
    const preferredLocs =
      userPropPrefs?.preferred_locations ?? userProfile.preferred_locations;
    const locationScore = this.scoreLocation(property.locality, preferredLocs);

    const minBedrooms = userPropPrefs?.bedrooms_min ?? 1;
    const bedroomsScore =
      property.bedrooms >= minBedrooms
        ? 100
        : Math.max(40, Math.round((property.bedrooms / minBedrooms) * 80));

    const furnishingPref = userPropPrefs?.furnishing_preference ?? "any";
    const reqAmenities = userPropPrefs?.required_amenities ?? [];
    const furnishingAndAmenitiesScore = this.scoreFurnishingAndAmenities(
      property,
      furnishingPref,
      reqAmenities
    );

    const prefTypes = userPropPrefs?.property_types ?? (
      userProfile.preferred_property_type ? [userProfile.preferred_property_type] : []
    );
    const availabilityAndTypeScore = this.scoreTypeAndAvailability(
      property,
      prefTypes
    );

    const rawScore =
      budgetScore * this.weights.budget +
      locationScore * this.weights.location +
      bedroomsScore * this.weights.bedroomsAndOccupancy +
      furnishingAndAmenitiesScore * this.weights.furnishingAndAmenities +
      availabilityAndTypeScore * this.weights.availabilityAndType;

    const score = hardFilterPassed ? Math.round(rawScore) : Math.min(30, Math.round(rawScore * 0.35));

    const matchReasons: string[] = [];
    const unmetRequirements: string[] = [];

    if (budgetScore >= 85) {
      matchReasons.push(
        targetListingType === "rent"
          ? `Fits budget at ~₹${effectivePerPersonRent.toLocaleString("en-IN")}/person`
          : `Within sale budget`
      );
    } else {
      unmetRequirements.push(
        `Slightly above target budget (₹${effectivePerPersonRent.toLocaleString("en-IN")}/person)`
      );
    }

    if (locationScore >= 90) {
      matchReasons.push(`In preferred locality (${property.locality})`);
    } else {
      unmetRequirements.push(`Located in ${property.locality} (outside top localities)`);
    }

    if (property.verification_status === "flagged") {
      unmetRequirements.push(
        `Caution: ${property.report_count} community report(s) under review`
      );
    } else if (property.verification_status === "pending") {
      unmetRequirements.push("Ownership verification pending");
    } else {
      matchReasons.push("Owner & property verification completed (demo)");
    }

    const missingAmenities = reqAmenities.filter(
      (a) => !property.amenities.includes(a)
    );
    if (missingAmenities.length > 0) {
      unmetRequirements.push(
        `Missing amenities: ${missingAmenities.map((a) => a.replace(/_/g, " ")).join(", ")}`
      );
    } else if (reqAmenities.length > 0) {
      matchReasons.push("Includes all required amenities");
    }

    return {
      property,
      score,
      hardFilterPassed,
      rejectionReasons,
      breakdown: {
        budget: Math.round(budgetScore),
        location: Math.round(locationScore),
        bedroomsAndOccupancy: Math.round(bedroomsScore),
        furnishingAndAmenities: Math.round(furnishingAndAmenitiesScore),
        availabilityAndType: Math.round(availabilityAndTypeScore),
      },
      matchReasons,
      unmetRequirements,
      monthlyCostBreakdown:
        targetListingType === "rent"
          ? {
              totalRent: property.price,
              estimatedPerPerson: effectivePerPersonRent,
              securityDeposit: property.security_deposit,
            }
          : undefined,
    };
  }

  rankProperties(
    userProfile: UserProfile,
    userPropPrefs: PropertyPreferences | null,
    properties: Property[],
    options: { listingType?: ListingType; groupSize?: number; includeRejected?: boolean } = {}
  ): PropertyMatchResult[] {
    const results = properties.map((p) =>
      this.evaluateProperty(userProfile, userPropPrefs, p, options)
    );

    const filtered = options.includeRejected
      ? results
      : results.filter((r) => r.hardFilterPassed);

    return filtered.sort((a, b) => b.score - a.score);
  }

  private scoreBudget(cost: number, maxBudget: number): number {
    if (maxBudget <= 0) return 60;
    if (cost <= maxBudget) {
      const savingsRatio = (maxBudget - cost) / maxBudget;
      return Math.min(100, Math.round(85 + savingsRatio * 15));
    }
    const overRatio = (cost - maxBudget) / maxBudget;
    return Math.max(15, Math.round(80 - overRatio * 150));
  }

  private scoreLocation(locality: string, preferred: string[]): number {
    if (preferred.length === 0) return 70;
    const loc = locality.toLowerCase();
    const exact = preferred.some((p) => loc.includes(p.toLowerCase()) || p.toLowerCase().includes(loc));
    return exact ? 100 : 45;
  }

  private scoreFurnishingAndAmenities(
    property: Property,
    furnishingPref: string,
    requiredAmenities: string[]
  ): number {
    let fScore = 100;
    if (furnishingPref !== "any" && property.furnishing !== furnishingPref) {
      fScore = 65;
    }
    let aScore = 100;
    if (requiredAmenities.length > 0) {
      const have = requiredAmenities.filter((a) =>
        property.amenities.includes(a)
      ).length;
      aScore = Math.round((have / requiredAmenities.length) * 100);
    }
    return Math.round(fScore * 0.4 + aScore * 0.6);
  }

  private scoreTypeAndAvailability(
    property: Property,
    preferredTypes: string[]
  ): number {
    let score = 80;
    if (preferredTypes.length === 0 || preferredTypes.includes(property.property_type)) {
      score += 20;
    }
    if (property.verification_status === "flagged") score -= 30;
    return Math.max(20, Math.min(100, score));
  }
}
