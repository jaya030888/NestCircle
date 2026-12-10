export type UserRole =
  | "flat_seeker"
  | "existing_flatmate"
  | "property_owner"
  | "property_broker";

export type FoodPreference =
  | "veg"
  | "non_veg"
  | "eggetarian"
  | "vegan"
  | "flexible";

export type SmokingPreference =
  | "non_smoker"
  | "outside_only"
  | "smoker"
  | "flexible";

export type SleepingSchedule = "early_bird" | "night_owl" | "flexible";

export type CleanlinessLevel = "high" | "medium" | "relaxed";

export type NoisePreference = "quiet" | "moderate" | "lively";

export type GuestPreference = "no_guests" | "occasional" | "frequent";

export type PetsPreference = "no_pets" | "pet_friendly" | "has_pet";

export type ListingType = "rent" | "sale";

export type FurnishingStatus = "furnished" | "semi_furnished" | "unfurnished";

export type PropertyType =
  | "apartment"
  | "independent_house"
  | "pg"
  | "studio"
  | "villa";

export type VerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "simulated_verified";

export type PropertyVerificationStatus =
  | "verified"
  | "simulated_verified"
  | "pending"
  | "flagged";

export interface PrivacySettings {
  show_gender: boolean;
  show_age: boolean;
  show_workplace: boolean;
  show_phone: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  role: UserRole;
  secondary_roles: UserRole[];
  age: number | null;
  gender: string | null;
  occupation: string | null;
  workplace_or_college: string | null;
  preferred_city: string;
  preferred_locations: string[];
  budget_min: number;
  budget_max: number;
  move_in_date: string | null;
  preferred_property_type: PropertyType | null;
  short_intro: string | null;
  privacy_settings: PrivacySettings;
  onboarding_completed: boolean;
  is_demo: boolean;
  community_names?: string[];
  created_at: string;
  updated_at: string;
}

export interface HardConstraints {
  strict_non_smoker: boolean;
  strict_max_budget: boolean;
  strict_veg_only: boolean;
  strict_no_pets: boolean;
}

export interface RoommatePreferences {
  id: string;
  user_id: string;
  food_preference: FoodPreference;
  smoking_preference: SmokingPreference;
  sleeping_schedule: SleepingSchedule;
  cleanliness_level: CleanlinessLevel;
  noise_preference: NoisePreference;
  guest_preference: GuestPreference;
  pets_preference: PetsPreference;
  lifestyle_tags: string[];
  deal_breakers: string[];
  hard_constraints: HardConstraints;
  updated_at: string;
}

export interface PropertyPreferences {
  id: string;
  user_id: string;
  listing_type: ListingType;
  preferred_city: string;
  preferred_locations: string[];
  budget_min: number;
  budget_max: number;
  bedrooms_min: number;
  furnishing_preference: FurnishingStatus | "any";
  required_amenities: string[];
  move_in_date: string | null;
  property_types: PropertyType[];
  updated_at: string;
}

export interface VerificationRecord {
  id: string;
  user_id: string;
  phone_status: VerificationStatus;
  email_status: VerificationStatus;
  org_status: VerificationStatus;
  id_status: VerificationStatus;
  is_simulated: boolean;
  checked_items: string[];
  notes: string | null;
  updated_at: string;
}

export interface Community {
  id: string;
  name: string;
  slug: string;
  city: string;
  category: "college" | "tech_park" | "neighborhood" | "lifestyle";
  description: string;
}

export interface PropertyImage {
  id: string;
  property_id: string;
  url: string;
  caption: string | null;
  sort_order: number;
}

export interface Property {
  id: string;
  owner_id: string;
  listing_type: ListingType;
  title: string;
  description: string;
  city: string;
  locality: string;
  address: string;
  price: number;
  security_deposit: number;
  bedrooms: number;
  bathrooms: number;
  furnishing: FurnishingStatus;
  amenities: string[];
  available_rooms: number;
  total_occupancy: number;
  current_occupants: number;
  available_from: string;
  property_type: PropertyType;
  contact_phone: string;
  contact_email: string;
  verification_status: PropertyVerificationStatus;
  ownership_doc_status: "pending" | "simulated_verified" | "verified" | "missing";
  report_count: number;
  is_demo: boolean;
  images: PropertyImage[];
  owner_name?: string;
  created_at: string;
  updated_at: string;
}

export interface FlatmateProfileBundle {
  profile: UserProfile;
  preferences: RoommatePreferences;
  verification: VerificationRecord;
}

export interface FlatmateMatchResult {
  candidate: FlatmateProfileBundle;
  score: number;
  hardFilterPassed: boolean;
  rejectionReasons: string[];
  breakdown: {
    budget: number;
    lifestyle: number;
    cleanliness: number;
    noiseAndSleep: number;
    food: number;
    location: number;
    other: number;
  };
  sharedPreferences: string[];
  potentialDifferences: string[];
}

export interface PropertyMatchResult {
  property: Property;
  score: number;
  hardFilterPassed: boolean;
  rejectionReasons: string[];
  breakdown: {
    budget: number;
    location: number;
    bedroomsAndOccupancy: number;
    furnishingAndAmenities: number;
    availabilityAndType: number;
  };
  matchReasons: string[];
  unmetRequirements: string[];
  monthlyCostBreakdown?: {
    totalRent: number;
    estimatedPerPerson: number;
    securityDeposit: number;
  };
}

export interface CombinedRecommendationResult {
  id: string;
  partners: FlatmateMatchResult[];
  property: PropertyMatchResult;
  combinedScore: number;
  flatmateScore: number;
  propertyScore: number;
  budgetFitScore: number;
  totalRent: number;
  userShare: number;
  partnerShares: Array<{ userId: string; name: string; share: number; maxBudget: number }>;
  combinedMaxBudget: number;
  compatibilityExplanation: string;
  propertyExplanation: string;
  conflicts: string[];
}

export interface ConnectionRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: "pending" | "accepted" | "rejected";
  message: string | null;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  participant_ids: string[];
  property_id: string | null;
  last_message_at: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export interface ClashConflict {
  area: string;
  severity: "low" | "medium" | "high";
  userAStance: string;
  userBStance: string;
  explanation: string;
  suggestedResolution: string;
}

export interface HouseRule {
  id: string;
  clash_report_id: string | null;
  title: string;
  category: "quiet_hours" | "cleaning" | "guests" | "kitchen" | "expenses" | "other";
  rule_text: string;
  is_accepted_a: boolean;
  is_accepted_b: boolean;
  created_by: string;
}

export interface ClashReport {
  id: string;
  user_a_id: string;
  user_b_id: string;
  shared_preferences: string[];
  conflicts: ClashConflict[];
  overall_harmony_score: number;
  generated_by: "gemini" | "deterministic";
  rules: HouseRule[];
  created_at: string;
}

export interface CheckIn {
  id: string;
  user_id: string;
  partner_id: string | null;
  month_label: string;
  harmony_rating: number;
  cleanliness_rating: number;
  noise_rating: number;
  notes: string | null;
  created_at: string;
}

export interface UserReference {
  id: string;
  author_id: string;
  author_name?: string;
  target_user_id: string;
  relationship_note: string;
  rating: number;
  comment: string;
  created_at: string;
}

export interface SafetyReport {
  id: string;
  reporter_id: string;
  target_type: "user" | "property";
  target_id: string;
  reason: string;
  details: string | null;
  status: "open" | "reviewing" | "resolved";
  created_at: string;
}
