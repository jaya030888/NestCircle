import { z } from "zod";

export const userRoleSchema = z.enum([
  "flat_seeker",
  "existing_flatmate",
  "property_owner",
  "property_broker",
]);

export const privacySettingsSchema = z.object({
  show_gender: z.boolean().default(false),
  show_age: z.boolean().default(true),
  show_workplace: z.boolean().default(true),
  show_phone: z.boolean().default(false),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().min(2).max(100),
  role: userRoleSchema.optional(),
  secondary_roles: z.array(userRoleSchema).optional(),
  age: z.number().int().min(18).max(100).nullable().optional(),
  gender: z.string().max(40).nullable().optional(),
  occupation: z.string().max(100).nullable().optional(),
  workplace_or_college: z.string().max(120).nullable().optional(),
  preferred_city: z.string().min(2).max(60).default("Bengaluru"),
  preferred_locations: z.array(z.string().min(1).max(60)).max(10).default([]),
  budget_min: z.number().int().min(0).max(500000).default(5000),
  budget_max: z.number().int().min(0).max(500000).default(25000),
  move_in_date: z.string().nullable().optional(),
  preferred_property_type: z
    .enum(["apartment", "independent_house", "pg", "studio", "villa"])
    .nullable()
    .optional(),
  short_intro: z.string().max(500).nullable().optional(),
  privacy_settings: privacySettingsSchema.optional(),
  onboarding_completed: z.boolean().optional(),
});

export const roommatePreferencesSchema = z.object({
  food_preference: z.enum(["veg", "non_veg", "eggetarian", "vegan", "flexible"]),
  smoking_preference: z.enum(["non_smoker", "outside_only", "smoker", "flexible"]),
  sleeping_schedule: z.enum(["early_bird", "night_owl", "flexible"]),
  cleanliness_level: z.enum(["high", "medium", "relaxed"]),
  noise_preference: z.enum(["quiet", "moderate", "lively"]),
  guest_preference: z.enum(["no_guests", "occasional", "frequent"]),
  pets_preference: z.enum(["no_pets", "pet_friendly", "has_pet"]),
  lifestyle_tags: z.array(z.string().max(40)).max(15).default([]),
  deal_breakers: z.array(z.string().max(60)).max(10).default([]),
  hard_constraints: z.object({
    strict_non_smoker: z.boolean(),
    strict_max_budget: z.boolean(),
    strict_veg_only: z.boolean(),
    strict_no_pets: z.boolean(),
  }),
});

export const propertyPreferencesSchema = z.object({
  listing_type: z.enum(["rent", "sale"]),
  preferred_city: z.string().min(2).max(60),
  preferred_locations: z.array(z.string().max(60)).max(10),
  budget_min: z.number().int().min(0),
  budget_max: z.number().int().min(0),
  bedrooms_min: z.number().int().min(1).max(10),
  furnishing_preference: z.enum(["furnished", "semi_furnished", "unfurnished", "any"]),
  required_amenities: z.array(z.string().max(40)).max(15),
  move_in_date: z.string().nullable().optional(),
  property_types: z.array(
    z.enum(["apartment", "independent_house", "pg", "studio", "villa"])
  ),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type RoommatePreferencesInput = z.infer<typeof roommatePreferencesSchema>;
export type PropertyPreferencesInput = z.infer<typeof propertyPreferencesSchema>;
