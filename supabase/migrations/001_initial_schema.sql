-- NestCircle Initial PostgreSQL Schema
-- Modular Monolith: People + Properties + Trust + AI Recommendations

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper trigger function for updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. PROFILES
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL CHECK (role IN ('flat_seeker', 'existing_flatmate', 'property_owner', 'property_broker')),
  secondary_roles TEXT[] NOT NULL DEFAULT '{}',
  age INTEGER CHECK (age IS NULL OR (age >= 18 AND age <= 100)),
  gender TEXT,
  occupation TEXT,
  workplace_or_college TEXT,
  preferred_city TEXT NOT NULL DEFAULT 'Bengaluru',
  preferred_locations TEXT[] NOT NULL DEFAULT '{}',
  budget_min INTEGER NOT NULL DEFAULT 5000 CHECK (budget_min >= 0),
  budget_max INTEGER NOT NULL DEFAULT 25000 CHECK (budget_max >= budget_min),
  move_in_date DATE,
  preferred_property_type TEXT DEFAULT 'apartment',
  short_intro TEXT,
  privacy_settings JSONB NOT NULL DEFAULT '{"show_gender": false, "show_age": true, "show_workplace": true, "show_phone": false}'::jsonb,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_city ON public.profiles(preferred_city);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 2. COMMUNITIES & MEMBERSHIPS
CREATE TABLE IF NOT EXISTS public.communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  city TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('college', 'tech_park', 'neighborhood', 'lifestyle')),
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.community_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID NOT NULL REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(community_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_community_memberships_user ON public.community_memberships(user_id);

-- 3. VERIFICATIONS
CREATE TABLE IF NOT EXISTS public.verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  phone_status TEXT NOT NULL DEFAULT 'unverified' CHECK (phone_status IN ('unverified', 'pending', 'verified', 'simulated_verified')),
  email_status TEXT NOT NULL DEFAULT 'unverified' CHECK (email_status IN ('unverified', 'pending', 'verified', 'simulated_verified')),
  org_status TEXT NOT NULL DEFAULT 'unverified' CHECK (org_status IN ('unverified', 'pending', 'verified', 'simulated_verified')),
  id_status TEXT NOT NULL DEFAULT 'unverified' CHECK (id_status IN ('unverified', 'pending', 'verified', 'simulated_verified')),
  is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
  checked_items TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_verifications_updated_at
  BEFORE UPDATE ON public.verifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. ROOMMATE PREFERENCES
CREATE TABLE IF NOT EXISTS public.roommate_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  food_preference TEXT NOT NULL DEFAULT 'flexible' CHECK (food_preference IN ('veg', 'non_veg', 'eggetarian', 'vegan', 'flexible')),
  smoking_preference TEXT NOT NULL DEFAULT 'non_smoker' CHECK (smoking_preference IN ('non_smoker', 'outside_only', 'smoker', 'flexible')),
  sleeping_schedule TEXT NOT NULL DEFAULT 'flexible' CHECK (sleeping_schedule IN ('early_bird', 'night_owl', 'flexible')),
  cleanliness_level TEXT NOT NULL DEFAULT 'medium' CHECK (cleanliness_level IN ('high', 'medium', 'relaxed')),
  noise_preference TEXT NOT NULL DEFAULT 'moderate' CHECK (noise_preference IN ('quiet', 'moderate', 'lively')),
  guest_preference TEXT NOT NULL DEFAULT 'occasional' CHECK (guest_preference IN ('no_guests', 'occasional', 'frequent')),
  pets_preference TEXT NOT NULL DEFAULT 'no_pets' CHECK (pets_preference IN ('no_pets', 'pet_friendly', 'has_pet')),
  lifestyle_tags TEXT[] NOT NULL DEFAULT '{}',
  deal_breakers TEXT[] NOT NULL DEFAULT '{}',
  hard_constraints JSONB NOT NULL DEFAULT '{"strict_non_smoker": false, "strict_max_budget": true, "strict_veg_only": false, "strict_no_pets": false}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_roommate_preferences_updated_at
  BEFORE UPDATE ON public.roommate_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 5. PROPERTY PREFERENCES
CREATE TABLE IF NOT EXISTS public.property_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_type TEXT NOT NULL DEFAULT 'rent' CHECK (listing_type IN ('rent', 'sale')),
  preferred_city TEXT NOT NULL DEFAULT 'Bengaluru',
  preferred_locations TEXT[] NOT NULL DEFAULT '{}',
  budget_min INTEGER NOT NULL DEFAULT 5000 CHECK (budget_min >= 0),
  budget_max INTEGER NOT NULL DEFAULT 25000 CHECK (budget_max >= budget_min),
  bedrooms_min INTEGER NOT NULL DEFAULT 1 CHECK (bedrooms_min >= 1),
  furnishing_preference TEXT NOT NULL DEFAULT 'any' CHECK (furnishing_preference IN ('furnished', 'semi_furnished', 'unfurnished', 'any')),
  required_amenities TEXT[] NOT NULL DEFAULT '{}',
  move_in_date DATE,
  property_types TEXT[] NOT NULL DEFAULT '{apartment}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_property_preferences_updated_at
  BEFORE UPDATE ON public.property_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. PROPERTIES & PROPERTY IMAGES
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  listing_type TEXT NOT NULL CHECK (listing_type IN ('rent', 'sale')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  city TEXT NOT NULL,
  locality TEXT NOT NULL,
  address TEXT NOT NULL,
  price INTEGER NOT NULL CHECK (price > 0),
  security_deposit INTEGER NOT NULL DEFAULT 0 CHECK (security_deposit >= 0),
  bedrooms INTEGER NOT NULL CHECK (bedrooms >= 1),
  bathrooms INTEGER NOT NULL DEFAULT 1 CHECK (bathrooms >= 1),
  furnishing TEXT NOT NULL CHECK (furnishing IN ('furnished', 'semi_furnished', 'unfurnished')),
  amenities TEXT[] NOT NULL DEFAULT '{}',
  available_rooms INTEGER NOT NULL DEFAULT 1 CHECK (available_rooms >= 0),
  total_occupancy INTEGER NOT NULL DEFAULT 2 CHECK (total_occupancy >= 1),
  current_occupants INTEGER NOT NULL DEFAULT 0 CHECK (current_occupants >= 0),
  available_from DATE NOT NULL DEFAULT CURRENT_DATE,
  property_type TEXT NOT NULL CHECK (property_type IN ('apartment', 'independent_house', 'pg', 'studio', 'villa')),
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('verified', 'simulated_verified', 'pending', 'flagged')),
  ownership_doc_status TEXT NOT NULL DEFAULT 'pending' CHECK (ownership_doc_status IN ('pending', 'simulated_verified', 'verified', 'missing')),
  report_count INTEGER NOT NULL DEFAULT 0,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_properties_listing_city ON public.properties(listing_type, city);
CREATE INDEX IF NOT EXISTS idx_properties_price ON public.properties(price);
CREATE INDEX IF NOT EXISTS idx_properties_owner ON public.properties(owner_id);

CREATE TRIGGER trg_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  caption TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_property_images_property ON public.property_images(property_id);

-- 7. MATCHING & RECOMMENDATION CACHES
CREATE TABLE IF NOT EXISTS public.flatmate_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  candidate_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  hard_filter_passed BOOLEAN NOT NULL DEFAULT TRUE,
  breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  reasons TEXT[] NOT NULL DEFAULT '{}',
  conflicts TEXT[] NOT NULL DEFAULT '{}',
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, candidate_id)
);

CREATE TABLE IF NOT EXISTS public.property_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  hard_filter_passed BOOLEAN NOT NULL DEFAULT TRUE,
  breakdown JSONB NOT NULL DEFAULT '{}'::jsonb,
  reasons TEXT[] NOT NULL DEFAULT '{}',
  unmet_requirements TEXT[] NOT NULL DEFAULT '{}',
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, property_id)
);

CREATE TABLE IF NOT EXISTS public.combined_recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_ids UUID[] NOT NULL,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  combined_score INTEGER NOT NULL CHECK (combined_score >= 0 AND combined_score <= 100),
  flatmate_score INTEGER NOT NULL,
  property_score INTEGER NOT NULL,
  budget_fit_score INTEGER NOT NULL,
  total_rent INTEGER NOT NULL,
  user_share INTEGER NOT NULL,
  partner_shares JSONB NOT NULL DEFAULT '{}'::jsonb,
  compatibility_explanation TEXT NOT NULL,
  property_explanation TEXT NOT NULL,
  conflicts TEXT[] NOT NULL DEFAULT '{}',
  computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. FAVOURITES, CONNECTIONS & MESSAGING
CREATE TABLE IF NOT EXISTS public.favourites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, property_id)
);

CREATE TABLE IF NOT EXISTS public.connection_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(sender_id, receiver_id)
);

CREATE TRIGGER trg_connection_requests_updated_at
  BEFORE UPDATE ON public.connection_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_ids UUID[] NOT NULL,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_conversations_participants ON public.conversations USING GIN(participant_ids);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON public.messages(conversation_id, created_at);

-- 9. CLASH REPORTS & HOUSE RULES
CREATE TABLE IF NOT EXISTS public.clash_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_b_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  shared_preferences TEXT[] NOT NULL DEFAULT '{}',
  conflicts JSONB NOT NULL DEFAULT '[]'::jsonb,
  overall_harmony_score INTEGER NOT NULL DEFAULT 75,
  generated_by TEXT NOT NULL DEFAULT 'deterministic',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.house_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clash_report_id UUID REFERENCES public.clash_reports(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('quiet_hours', 'cleaning', 'guests', 'kitchen', 'expenses', 'other')),
  rule_text TEXT NOT NULL,
  is_accepted_a BOOLEAN NOT NULL DEFAULT FALSE,
  is_accepted_b BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. CHECK-INS, REFERENCES, REPORTS, BLOCKED USERS
CREATE TABLE IF NOT EXISTS public.check_ins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  partner_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  month_label TEXT NOT NULL,
  harmony_rating INTEGER NOT NULL CHECK (harmony_rating BETWEEN 1 AND 5),
  cleanliness_rating INTEGER NOT NULL CHECK (cleanliness_rating BETWEEN 1 AND 5),
  noise_rating INTEGER NOT NULL CHECK (noise_rating BETWEEN 1 AND 5),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.references (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  relationship_note TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('user', 'property')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.blocked_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(blocker_id, blocked_id)
);
