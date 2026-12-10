import type {
  FlatmateMatchResult,
  FlatmateProfileBundle,
} from "@/types/domain";

export interface FlatmateWeights {
  budget: number;
  lifestyle: number;
  cleanliness: number;
  noiseAndSleep: number;
  food: number;
  location: number;
  other: number;
}

export const DEFAULT_FLATMATE_WEIGHTS: FlatmateWeights = {
  budget: 0.2,
  lifestyle: 0.25,
  cleanliness: 0.15,
  noiseAndSleep: 0.15,
  food: 0.1,
  location: 0.1,
  other: 0.05,
};

export class FlatmateMatchingService {
  private weights: FlatmateWeights;

  constructor(weights: FlatmateWeights = DEFAULT_FLATMATE_WEIGHTS) {
    this.weights = weights;
  }

  evaluatePair(
    user: FlatmateProfileBundle,
    candidate: FlatmateProfileBundle
  ): FlatmateMatchResult {
    const rejectionReasons: string[] = [];

    // 1. HARD CONSTRAINTS
    const uPref = user.preferences;
    const cPref = candidate.preferences;

    if (
      user.profile.preferred_city.toLowerCase() !==
      candidate.profile.preferred_city.toLowerCase()
    ) {
      rejectionReasons.push(
        `Different cities (${user.profile.preferred_city} vs ${candidate.profile.preferred_city})`
      );
    }

    if (
      (uPref.hard_constraints.strict_non_smoker &&
        cPref.smoking_preference !== "non_smoker") ||
      (cPref.hard_constraints.strict_non_smoker &&
        uPref.smoking_preference !== "non_smoker")
    ) {
      rejectionReasons.push(
        `Hard constraint violated: strict non-smoker preference (${cPref.smoking_preference.replace(/_/g, " ")})`
      );
    }

    if (
      (uPref.hard_constraints.strict_veg_only &&
        cPref.food_preference !== "veg" &&
        cPref.food_preference !== "vegan") ||
      (cPref.hard_constraints.strict_veg_only &&
        uPref.food_preference !== "veg" &&
        uPref.food_preference !== "vegan")
    ) {
      rejectionReasons.push(
        `Hard constraint violated: vegetarian-only kitchen requirement`
      );
    }

    if (
      (uPref.hard_constraints.strict_no_pets &&
        cPref.pets_preference === "has_pet") ||
      (cPref.hard_constraints.strict_no_pets &&
        uPref.pets_preference === "has_pet")
    ) {
      rejectionReasons.push(
        `Hard constraint violated: strict no-pets requirement`
      );
    }

    const hardFilterPassed = rejectionReasons.length === 0;

    // 2. WEIGHTED SOFT PREFERENCES
    const budgetScore = this.scoreBudget(
      user.profile.budget_min,
      user.profile.budget_max,
      candidate.profile.budget_min,
      candidate.profile.budget_max
    );

    const lifestyleScore = this.scoreLifestyle(uPref, cPref);
    const cleanlinessScore = this.scoreCleanliness(
      uPref.cleanliness_level,
      cPref.cleanliness_level
    );
    const noiseAndSleepScore = this.scoreNoiseAndSleep(uPref, cPref);
    const foodScore = this.scoreFood(uPref.food_preference, cPref.food_preference);
    const locationScore = this.scoreLocations(
      user.profile.preferred_locations,
      candidate.profile.preferred_locations
    );
    const otherScore = this.scoreOther(uPref, cPref);

    const rawTotal =
      budgetScore * this.weights.budget +
      lifestyleScore * this.weights.lifestyle +
      cleanlinessScore * this.weights.cleanliness +
      noiseAndSleepScore * this.weights.noiseAndSleep +
      foodScore * this.weights.food +
      locationScore * this.weights.location +
      otherScore * this.weights.other;

    const score = hardFilterPassed ? Math.round(rawTotal) : Math.min(35, Math.round(rawTotal * 0.4));

    const { sharedPreferences, potentialDifferences } = this.buildExplanations(
      user,
      candidate,
      {
        budgetScore,
        cleanlinessScore,
        noiseAndSleepScore,
        foodScore,
        locationScore,
      }
    );

    return {
      candidate,
      score,
      hardFilterPassed,
      rejectionReasons,
      breakdown: {
        budget: Math.round(budgetScore),
        lifestyle: Math.round(lifestyleScore),
        cleanliness: Math.round(cleanlinessScore),
        noiseAndSleep: Math.round(noiseAndSleepScore),
        food: Math.round(foodScore),
        location: Math.round(locationScore),
        other: Math.round(otherScore),
      },
      sharedPreferences,
      potentialDifferences,
    };
  }

  rankMatches(
    user: FlatmateProfileBundle,
    candidates: FlatmateProfileBundle[],
    options: { includeRejected?: boolean } = {}
  ): FlatmateMatchResult[] {
    const results = candidates
      .filter((c) => c.profile.id !== user.profile.id)
      .map((c) => this.evaluatePair(user, c));

    const filtered = options.includeRejected
      ? results
      : results.filter((r) => r.hardFilterPassed);

    return filtered.sort((a, b) => {
      if (a.hardFilterPassed !== b.hardFilterPassed) {
        return a.hardFilterPassed ? -1 : 1;
      }
      return b.score - a.score;
    });
  }

  private scoreBudget(
    minA: number,
    maxA: number,
    minB: number,
    maxB: number
  ): number {
    if (maxA <= 0 || maxB <= 0) return 50;
    const overlapStart = Math.max(minA, minB);
    const overlapEnd = Math.min(maxA, maxB);
    if (overlapEnd >= overlapStart) {
      const overlap = overlapEnd - overlapStart;
      const union = Math.max(maxA, maxB) - Math.min(minA, minB);
      if (union === 0) return 100;
      return Math.min(100, Math.round(70 + (overlap / union) * 30));
    }
    const gap = overlapStart - overlapEnd;
    const avgMax = (maxA + maxB) / 2;
    const penalty = (gap / Math.max(1, avgMax)) * 100;
    return Math.max(20, Math.round(75 - penalty));
  }

  private scoreLifestyle(
    a: FlatmateProfileBundle["preferences"],
    b: FlatmateProfileBundle["preferences"]
  ): number {
    let score = 65;
    if (a.smoking_preference === b.smoking_preference) score += 15;
    else if (
      a.smoking_preference === "flexible" ||
      b.smoking_preference === "flexible"
    ) {
      score += 8;
    }

    const tagsA = new Set(a.lifestyle_tags.map((t) => t.toLowerCase()));
    const tagsB = new Set(b.lifestyle_tags.map((t) => t.toLowerCase()));
    let shared = 0;
    for (const t of tagsA) {
      if (tagsB.has(t)) shared++;
    }
    score += Math.min(20, shared * 7);
    return Math.min(100, score);
  }

  private scoreCleanliness(a: string, b: string): number {
    if (a === b) return 100;
    if (
      (a === "high" && b === "medium") ||
      (a === "medium" && b === "high") ||
      (a === "medium" && b === "relaxed") ||
      (a === "relaxed" && b === "medium")
    ) {
      return 70;
    }
    return 35;
  }

  private scoreNoiseAndSleep(
    a: FlatmateProfileBundle["preferences"],
    b: FlatmateProfileBundle["preferences"]
  ): number {
    let noiseScore = 100;
    if (a.noise_preference !== b.noise_preference) {
      if (
        (a.noise_preference === "quiet" && b.noise_preference === "lively") ||
        (a.noise_preference === "lively" && b.noise_preference === "quiet")
      ) {
        noiseScore = 30;
      } else {
        noiseScore = 70;
      }
    }

    let sleepScore = 100;
    if (
      a.sleeping_schedule !== b.sleeping_schedule &&
      a.sleeping_schedule !== "flexible" &&
      b.sleeping_schedule !== "flexible"
    ) {
      sleepScore = 40;
    } else if (a.sleeping_schedule !== b.sleeping_schedule) {
      sleepScore = 75;
    }

    return Math.round((noiseScore + sleepScore) / 2);
  }

  private scoreFood(a: string, b: string): number {
    if (a === b || a === "flexible" || b === "flexible") return 100;
    if (
      (a === "veg" && b === "vegan") ||
      (a === "vegan" && b === "veg") ||
      (a === "veg" && b === "eggetarian") ||
      (a === "eggetarian" && b === "veg")
    ) {
      return 80;
    }
    return 50;
  }

  private scoreLocations(locsA: string[], locsB: string[]): number {
    if (locsA.length === 0 || locsB.length === 0) return 60;
    const setA = new Set(locsA.map((l) => l.toLowerCase()));
    const matches = locsB.filter((l) => setA.has(l.toLowerCase())).length;
    if (matches >= 2) return 100;
    if (matches === 1) return 85;
    return 40;
  }

  private scoreOther(
    a: FlatmateProfileBundle["preferences"],
    b: FlatmateProfileBundle["preferences"]
  ): number {
    let score = 50;
    if (a.guest_preference === b.guest_preference) score += 25;
    else if (
      a.guest_preference === "occasional" ||
      b.guest_preference === "occasional"
    ) {
      score += 15;
    }
    if (a.pets_preference === b.pets_preference) score += 25;
    else if (
      a.pets_preference !== "no_pets" &&
      b.pets_preference !== "no_pets"
    ) {
      score += 15;
    }
    return Math.min(100, score);
  }

  private buildExplanations(
    user: FlatmateProfileBundle,
    candidate: FlatmateProfileBundle,
    scores: {
      budgetScore: number;
      cleanlinessScore: number;
      noiseAndSleepScore: number;
      foodScore: number;
      locationScore: number;
    }
  ) {
    const sharedPreferences: string[] = [];
    const potentialDifferences: string[] = [];

    const uPref = user.preferences;
    const cPref = candidate.preferences;

    if (scores.budgetScore >= 80) {
      sharedPreferences.push(
        `Aligned budget (₹${candidate.profile.budget_min.toLocaleString("en-IN")}–₹${candidate.profile.budget_max.toLocaleString("en-IN")})`
      );
    } else if (scores.budgetScore < 60) {
      potentialDifferences.push(
        `Budget range differs (₹${candidate.profile.budget_min.toLocaleString("en-IN")}–₹${candidate.profile.budget_max.toLocaleString("en-IN")})`
      );
    }

    if (uPref.smoking_preference === cPref.smoking_preference) {
      sharedPreferences.push(
        `Both ${uPref.smoking_preference.replace(/_/g, " ")}`
      );
    } else {
      potentialDifferences.push(
        `Smoking preference differs (${cPref.smoking_preference.replace(/_/g, " ")})`
      );
    }

    if (uPref.cleanliness_level === cPref.cleanliness_level) {
      sharedPreferences.push(`Matching ${uPref.cleanliness_level} cleanliness standard`);
    } else if (scores.cleanlinessScore < 60) {
      potentialDifferences.push(
        `Cleanliness expectation differs (you: ${uPref.cleanliness_level}, them: ${cPref.cleanliness_level})`
      );
    }

    if (scores.noiseAndSleepScore >= 85) {
      sharedPreferences.push(
        `Compatible ${cPref.noise_preference} noise & ${cPref.sleeping_schedule.replace(/_/g, " ")} schedule`
      );
    } else {
      potentialDifferences.push(
        `Schedule/noise difference (${cPref.sleeping_schedule.replace(/_/g, " ")}, ${cPref.noise_preference} noise)`
      );
    }

    if (scores.locationScore >= 80) {
      const common = user.profile.preferred_locations.filter((l) =>
        candidate.profile.preferred_locations
          .map((x) => x.toLowerCase())
          .includes(l.toLowerCase())
      );
      if (common.length > 0) {
        sharedPreferences.push(`Both prefer ${common.join(", ")}`);
      }
    }

    if (uPref.food_preference === cPref.food_preference) {
      sharedPreferences.push(`Same food preference (${uPref.food_preference})`);
    } else if (scores.foodScore <= 50) {
      potentialDifferences.push(
        `Food preference differs (${uPref.food_preference} vs ${cPref.food_preference})`
      );
    }

    return { sharedPreferences, potentialDifferences };
  }
}
