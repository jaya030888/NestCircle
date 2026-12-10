-- NestCircle Row Level Security Policies

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roommate_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flatmate_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.combined_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favourites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.connection_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clash_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.house_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.check_ins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.references ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Profiles are viewable by authenticated users" ON public.profiles
  FOR SELECT USING (auth.role() = 'authenticated' OR is_demo = TRUE);

CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Communities
CREATE POLICY "Communities are viewable by everyone" ON public.communities
  FOR SELECT USING (TRUE);

CREATE POLICY "Community memberships viewable by authenticated" ON public.community_memberships
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users manage own community memberships" ON public.community_memberships
  FOR ALL USING (auth.uid() = user_id);

-- Verifications
CREATE POLICY "Verification statuses viewable by authenticated" ON public.verifications
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users manage own verification record" ON public.verifications
  FOR ALL USING (auth.uid() = user_id);

-- Preferences
CREATE POLICY "Roommate preferences viewable for matching" ON public.roommate_preferences
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users manage own roommate preferences" ON public.roommate_preferences
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Property preferences viewable by owner" ON public.property_preferences
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users manage own property preferences" ON public.property_preferences
  FOR ALL USING (auth.uid() = user_id);

-- Properties & Images
CREATE POLICY "Properties are publicly viewable" ON public.properties
  FOR SELECT USING (TRUE);

CREATE POLICY "Owners and brokers can insert properties" ON public.properties
  FOR INSERT WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Owners can update own properties" ON public.properties
  FOR UPDATE USING (auth.uid() = owner_id);

CREATE POLICY "Owners can delete own properties" ON public.properties
  FOR DELETE USING (auth.uid() = owner_id);

CREATE POLICY "Property images are publicly viewable" ON public.property_images
  FOR SELECT USING (TRUE);

CREATE POLICY "Property owners manage own property images" ON public.property_images
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_id AND p.owner_id = auth.uid()
    )
  );

-- Match Caches
CREATE POLICY "Users view own flatmate matches" ON public.flatmate_matches
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users view own property matches" ON public.property_matches
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users view own combined recommendations" ON public.combined_recommendations
  FOR ALL USING (auth.uid() = user_id);

-- Favourites
CREATE POLICY "Users manage own favourites" ON public.favourites
  FOR ALL USING (auth.uid() = user_id);

-- Connection Requests
CREATE POLICY "Users view own connection requests" ON public.connection_requests
  FOR SELECT USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users create connection requests as sender" ON public.connection_requests
  FOR INSERT WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Participants update connection requests" ON public.connection_requests
  FOR UPDATE USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

-- Conversations & Messages
CREATE POLICY "Participants view conversations" ON public.conversations
  FOR SELECT USING (auth.uid() = ANY(participant_ids));

CREATE POLICY "Participants create conversations" ON public.conversations
  FOR INSERT WITH CHECK (auth.uid() = ANY(participant_ids));

CREATE POLICY "Participants view messages" ON public.messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id AND auth.uid() = ANY(c.participant_ids)
    )
  );

CREATE POLICY "Participants send messages" ON public.messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.conversations c
      WHERE c.id = conversation_id AND auth.uid() = ANY(c.participant_ids)
    )
  );

-- Clash Reports & House Rules
CREATE POLICY "Participants view clash reports" ON public.clash_reports
  FOR ALL USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

CREATE POLICY "Participants manage house rules" ON public.house_rules
  FOR ALL USING (
    auth.uid() = created_by OR
    EXISTS (
      SELECT 1 FROM public.clash_reports cr
      WHERE cr.id = clash_report_id AND (auth.uid() = cr.user_a_id OR auth.uid() = cr.user_b_id)
    )
  );

-- Check-ins & References
CREATE POLICY "Users manage own check-ins" ON public.check_ins
  FOR ALL USING (auth.uid() = user_id OR auth.uid() = partner_id);

CREATE POLICY "References viewable by authenticated" ON public.references
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users create references" ON public.references
  FOR INSERT WITH CHECK (auth.uid() = author_id);

-- Reports & Blocked Users
CREATE POLICY "Users view and create own reports" ON public.reports
  FOR ALL USING (auth.uid() = reporter_id);

CREATE POLICY "Users manage own blocked list" ON public.blocked_users
  FOR ALL USING (auth.uid() = blocker_id);
