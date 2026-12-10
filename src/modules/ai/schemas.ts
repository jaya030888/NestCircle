import { z } from "zod";

export const extractedPreferencesSchema = z.object({
  budget_min: z.number().int().min(0).max(500000).nullable().optional(),
  budget_max: z.number().int().min(0).max(500000).nullable().optional(),
  preferred_city: z.string().min(2).max(60).nullable().optional(),
  preferred_locations: z.array(z.string().min(1).max(60)).default([]),
  smoking_preference: z
    .enum(["non_smoker", "outside_only", "smoker", "flexible"])
    .nullable()
    .optional(),
  cleanliness_level: z.enum(["high", "medium", "relaxed"]).nullable().optional(),
  noise_preference: z.enum(["quiet", "moderate", "lively"]).nullable().optional(),
  sleeping_schedule: z
    .enum(["early_bird", "night_owl", "flexible"])
    .nullable()
    .optional(),
  food_preference: z
    .enum(["veg", "non_veg", "eggetarian", "vegan", "flexible"])
    .nullable()
    .optional(),
  guest_preference: z
    .enum(["no_guests", "occasional", "frequent"])
    .nullable()
    .optional(),
  pets_preference: z
    .enum(["no_pets", "pet_friendly", "has_pet"])
    .nullable()
    .optional(),
  lifestyle_tags: z.array(z.string().max(40)).default([]),
  deal_breakers: z.array(z.string().max(60)).default([]),
  strict_non_smoker: z.boolean().optional(),
  strict_veg_only: z.boolean().optional(),
  assistant_reply: z.string().min(1).max(600),
});

export type ExtractedPreferences = z.infer<typeof extractedPreferencesSchema>;

export interface PreferenceExtractionResult {
  extracted: ExtractedPreferences;
  source: "gemini" | "demo_fallback";
  model: string;
}
