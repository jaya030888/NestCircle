-- NestCircle Seed Data for Supabase PostgreSQL
-- Note: Inserts demo auth users into auth.users for local/hackathon Supabase instances.
-- Password for all demo accounts in Supabase: NestCircleDemo@123

-- 1. Communities
INSERT INTO public.communities (id, name, slug, city, category, description) VALUES
  ('c1000000-0000-4000-8000-000000000001', 'Christ & Koramangala Scholars', 'christ-koramangala', 'Bengaluru', 'college', 'Students and interns around Koramangala, Christ University, and BTM.'),
  ('c1000000-0000-4000-8000-000000000002', 'Indiranagar & Domlur Techies', 'indiranagar-techies', 'Bengaluru', 'tech_park', 'Product engineers, designers, and startup folks near Indiranagar Metro.'),
  ('c1000000-0000-4000-8000-000000000003', 'HSR & Bellandur Builders', 'hsr-bellandur', 'Bengaluru', 'neighborhood', 'Quiet, clean-living professionals near HSR Sector 2 and Outer Ring Road.'),
  ('c1000000-0000-4000-8000-000000000004', 'Powai & IIT Bombay Circle', 'powai-iitb', 'Mumbai', 'college', 'Researchers, postgrads, and young professionals in Powai & Chandivali.'),
  ('c1000000-0000-4000-8000-000000000005', 'Quiet Readers & Early Birds', 'quiet-early-birds', 'Bengaluru', 'lifestyle', 'Non-smoking, quiet-hours-first flatmates who value calm evenings.')
ON CONFLICT (slug) DO NOTHING;

-- 2. Demo Auth Users (Supabase local/dev)
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
VALUES
  ('11111111-1111-4111-8111-111111111101', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'aarav.mehta@demo.nestcircle.in', crypt('NestCircleDemo@123', gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Aarav Mehta (Demo)"}'),
  ('11111111-1111-4111-8111-111111111102', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rohan.kulkarni@demo.nestcircle.in', crypt('NestCircleDemo@123', gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Rohan Kulkarni (Demo)"}'),
  ('11111111-1111-4111-8111-111111111103', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'kabir.verma@demo.nestcircle.in', crypt('NestCircleDemo@123', gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Kabir Verma (Demo)"}'),
  ('11111111-1111-4111-8111-111111111104', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'devika.nair@demo.nestcircle.in', crypt('NestCircleDemo@123', gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Devika Nair (Demo)"}'),
  ('33333333-3333-4333-8333-333333333301', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rajeshwari.owner@demo.nestcircle.in', crypt('NestCircleDemo@123', gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Rajeshwari Properties (Demo Owner)"}'),
  ('33333333-3333-4333-8333-333333333302', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'suresh.menon@demo.nestcircle.in', crypt('NestCircleDemo@123', gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Suresh Menon (Demo Owner)"}'),
  ('33333333-3333-4333-8333-333333333303', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'anita.desai@demo.nestcircle.in', crypt('NestCircleDemo@123', gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Anita Desai (Demo Owner)"}'),
  ('33333333-3333-4333-8333-333333333304', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'horizon.brokers@demo.nestcircle.in', crypt('NestCircleDemo@123', gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Horizon Homes (Demo Broker)"}'),
  ('33333333-3333-4333-8333-333333333305', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'vikramaditya.estates@demo.nestcircle.in', crypt('NestCircleDemo@123', gen_salt('bf')), NOW(), NOW(), NOW(), '{"provider":"email","providers":["email"]}', '{"full_name":"Vikramaditya Estates (Demo Owner)"}')
ON CONFLICT (id) DO NOTHING;

-- 3. Profiles
INSERT INTO public.profiles (id, email, full_name, role, age, gender, occupation, workplace_or_college, preferred_city, preferred_locations, budget_min, budget_max, move_in_date, preferred_property_type, short_intro, onboarding_completed, is_demo)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'aarav.mehta@demo.nestcircle.in', 'Aarav Mehta (Demo)', 'flat_seeker', 23, 'Male', 'Software Engineer', 'FinStack Labs, Koramangala', 'Bengaluru', ARRAY['Koramangala','HSR Layout','BTM Layout'], 5500, 7500, '2027-01-01', 'apartment', 'Quiet, clean-living backend engineer looking for a peaceful 2BHK near Koramangala.', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111102', 'rohan.kulkarni@demo.nestcircle.in', 'Rohan Kulkarni (Demo)', 'flat_seeker', 24, 'Male', 'Data Analyst', 'MetricPulse, HSR Sector 2', 'Bengaluru', ARRAY['Koramangala','HSR Layout'], 5000, 6500, '2027-01-01', 'apartment', 'Early riser, enjoys home-cooked veg meals, keeps shared spaces spotless.', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111103', 'kabir.verma@demo.nestcircle.in', 'Kabir Verma (Demo)', 'flat_seeker', 25, 'Male', 'Growth Marketer', 'UrbanKart, Indiranagar', 'Bengaluru', ARRAY['Koramangala','Indiranagar'], 6000, 9000, '2027-01-05', 'apartment', 'Social and outgoing, hosts weekend board-game nights, smokes occasionally.', TRUE, TRUE),
  ('11111111-1111-4111-8111-111111111104', 'devika.nair@demo.nestcircle.in', 'Devika Nair (Demo)', 'flat_seeker', 24, 'Female', 'Product Designer', 'StudioKite, Indiranagar', 'Bengaluru', ARRAY['Koramangala','Indiranagar'], 6000, 8500, '2027-01-01', 'apartment', 'Clean and friendly designer, usually works late until 1 AM.', TRUE, TRUE),
  ('33333333-3333-4333-8333-333333333301', 'rajeshwari.owner@demo.nestcircle.in', 'Rajeshwari Properties (Demo Owner)', 'property_owner', 48, 'Female', 'Property Owner', 'Koramangala Homeowners Assoc.', 'Bengaluru', ARRAY['Koramangala','BTM Layout'], 0, 0, NULL, 'apartment', 'Direct owner of well-maintained apartments in Koramangala.', TRUE, TRUE),
  ('33333333-3333-4333-8333-333333333302', 'suresh.menon@demo.nestcircle.in', 'Suresh Menon (Demo Owner)', 'property_owner', 52, 'Male', 'Property Owner', 'HSR Layout', 'Bengaluru', ARRAY['HSR Layout','Bellandur'], 0, 0, NULL, 'apartment', 'Verified landlord offering student & techie friendly flats.', TRUE, TRUE),
  ('33333333-3333-4333-8333-333333333303', 'anita.desai@demo.nestcircle.in', 'Anita Desai (Demo Owner)', 'property_owner', 44, 'Female', 'Property Owner', 'Indiranagar', 'Bengaluru', ARRAY['Indiranagar','Domlur'], 0, 0, NULL, 'independent_house', 'Owner of sunlit independent floors in Indiranagar.', TRUE, TRUE),
  ('33333333-3333-4333-8333-333333333304', 'horizon.brokers@demo.nestcircle.in', 'Horizon Homes (Demo Broker)', 'property_broker', 35, 'Male', 'RERA Registered Broker', 'Horizon Realty', 'Bengaluru', ARRAY['Koramangala','Indiranagar'], 0, 0, NULL, 'apartment', 'Transparent rental and resale listings.', TRUE, TRUE),
  ('33333333-3333-4333-8333-333333333305', 'vikramaditya.estates@demo.nestcircle.in', 'Vikramaditya Estates (Demo Owner)', 'property_owner', 55, 'Male', 'Property Owner', 'Powai, Mumbai', 'Mumbai', ARRAY['Powai','Chandivali'], 0, 0, NULL, 'apartment', 'Powai residential apartments.', TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 4. Roommate Preferences
INSERT INTO public.roommate_preferences (user_id, food_preference, smoking_preference, sleeping_schedule, cleanliness_level, noise_preference, guest_preference, pets_preference, lifestyle_tags, deal_breakers, hard_constraints)
VALUES
  ('11111111-1111-4111-8111-111111111101', 'veg', 'non_smoker', 'early_bird', 'high', 'quiet', 'occasional', 'no_pets', ARRAY['reading','fitness','home_cooking'], ARRAY['smoking','loud_noise'], '{"strict_non_smoker":true,"strict_max_budget":true,"strict_veg_only":false,"strict_no_pets":true}'),
  ('11111111-1111-4111-8111-111111111102', 'veg', 'non_smoker', 'early_bird', 'high', 'quiet', 'occasional', 'no_pets', ARRAY['morning_jog','home_cooking','reading'], ARRAY['smoking','late_parties'], '{"strict_non_smoker":true,"strict_max_budget":true,"strict_veg_only":false,"strict_no_pets":true}'),
  ('11111111-1111-4111-8111-111111111103', 'non_veg', 'smoker', 'night_owl', 'relaxed', 'lively', 'frequent', 'pet_friendly', ARRAY['gaming','music','weekend_hosting'], ARRAY['strict_curfew'], '{"strict_non_smoker":false,"strict_max_budget":false,"strict_veg_only":false,"strict_no_pets":false}'),
  ('11111111-1111-4111-8111-111111111104', 'eggetarian', 'non_smoker', 'night_owl', 'high', 'lively', 'occasional', 'no_pets', ARRAY['design','late_night_calls','music'], ARRAY['smoking'], '{"strict_non_smoker":true,"strict_max_budget":false,"strict_veg_only":false,"strict_no_pets":false}')
ON CONFLICT (user_id) DO NOTHING;

-- 5. Sample Properties
INSERT INTO public.properties (id, owner_id, listing_type, title, description, city, locality, address, price, security_deposit, bedrooms, bathrooms, furnishing, amenities, available_rooms, total_occupancy, current_occupants, available_from, property_type, contact_phone, contact_email, verification_status, ownership_doc_status, report_count, is_demo)
VALUES
  ('44444444-4444-4444-8444-444444444401', '33333333-3333-4333-8333-333333333301', 'rent', 'Sunlit 2BHK Apartment in Koramangala 4th Block', 'Quiet tree-lined street 600m from Christ University and tech hubs.', 'Bengaluru', 'Koramangala', '14th Main, 4th Block, Koramangala', 13000, 39000, 2, 2, 'semi_furnished', ARRAY['wifi','washing_machine','power_backup','balcony','water_purifier'], 2, 2, 0, '2027-01-01', 'apartment', '+91 98000 11001', 'rajeshwari.owner@demo.nestcircle.in', 'simulated_verified', 'simulated_verified', 0, TRUE),
  ('44444444-4444-4444-8444-444444444402', '33333333-3333-4333-8333-333333333302', 'rent', 'Calm 2BHK near HSR Sector 2 Park', 'Well-ventilated 2BHK in a quiet residential lane.', 'Bengaluru', 'HSR Layout', '27th Main, Sector 2, HSR Layout', 15000, 45000, 2, 2, 'semi_furnished', ARRAY['wifi','power_backup','water_purifier','security_guard'], 2, 2, 0, '2027-01-01', 'apartment', '+91 98000 11002', 'suresh.menon@demo.nestcircle.in', 'simulated_verified', 'simulated_verified', 0, TRUE),
  ('44444444-4444-4444-8444-444444444405', '33333333-3333-4333-8333-333333333304', 'rent', 'Cozy Studio near Christ Back Gate', 'Compact private studio with kitchenette. Pending owner document verification.', 'Bengaluru', 'Koramangala', 'SG Palya, Koramangala', 9500, 25000, 1, 1, 'furnished', ARRAY['wifi','power_backup','study_desk'], 1, 1, 0, '2027-01-01', 'studio', '+91 98000 11004', 'horizon.brokers@demo.nestcircle.in', 'pending', 'pending', 0, TRUE),
  ('55555555-5555-4555-8555-555555555501', '33333333-3333-4333-8333-333333333301', 'sale', '3BHK Corner Residence for Sale in Koramangala 3rd Block', 'A-Khata east-facing 3BHK apartment (1,680 sq.ft).', 'Bengaluru', 'Koramangala', '3rd Block, Koramangala', 14500000, 0, 3, 3, 'semi_furnished', ARRAY['car_parking','power_backup','security_guard','balcony'], 3, 4, 0, '2027-01-15', 'apartment', '+91 98000 11001', 'rajeshwari.owner@demo.nestcircle.in', 'simulated_verified', 'simulated_verified', 0, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.property_images (property_id, url, caption, sort_order) VALUES
  ('44444444-4444-4444-8444-444444444401', '/images/properties/prop-1.svg', 'Sunlit living area', 0),
  ('44444444-4444-4444-8444-444444444402', '/images/properties/prop-2.svg', 'Building exterior', 0),
  ('44444444-4444-4444-8444-444444444405', '/images/properties/prop-3.svg', 'Studio interior', 0),
  ('55555555-5555-4555-8555-555555555501', '/images/properties/prop-2.svg', 'Apartment facade', 0)
ON CONFLICT DO NOTHING;
