import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoStore } from "@/lib/demo/store";
import type {
  FlatmateProfileBundle,
  PropertyPreferences,
  RoommatePreferences,
  UserProfile,
  VerificationRecord,
} from "@/types/domain";
import type {
  ProfileUpdateInput,
  PropertyPreferencesInput,
  RoommatePreferencesInput,
} from "./schemas";

const DEFAULT_PREFS = (userId: string): RoommatePreferences => ({
  id: `rp-${userId}`,
  user_id: userId,
  food_preference: "flexible",
  smoking_preference: "non_smoker",
  sleeping_schedule: "flexible",
  cleanliness_level: "medium",
  noise_preference: "moderate",
  guest_preference: "occasional",
  pets_preference: "no_pets",
  lifestyle_tags: [],
  deal_breakers: [],
  hard_constraints: {
    strict_non_smoker: false,
    strict_max_budget: true,
    strict_veg_only: false,
    strict_no_pets: false,
  },
  updated_at: new Date().toISOString(),
});

const DEFAULT_VERIFICATION = (userId: string): VerificationRecord => ({
  id: `ver-${userId}`,
  user_id: userId,
  phone_status: "unverified",
  email_status: "simulated_verified",
  org_status: "unverified",
  id_status: "unverified",
  is_simulated: true,
  checked_items: ["Demo Email Check"],
  notes: "Simulated verification status.",
  updated_at: new Date().toISOString(),
});

export class ProfileRepository {
  async getById(userId: string): Promise<UserProfile | null> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return null;
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      return (data as UserProfile | null) ?? null;
    }
    const store = getDemoStore();
    return store.profiles.find((p) => p.id === userId) ?? null;
  }

  async updateProfile(
    userId: string,
    input: Partial<ProfileUpdateInput>
  ): Promise<UserProfile | null> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return null;
      const { data, error } = await supabase
        .from("profiles")
        .update({
          ...input,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return data as UserProfile;
    }

    const store = getDemoStore();
    const idx = store.profiles.findIndex((p) => p.id === userId);
    if (idx === -1) return null;
    const updated: UserProfile = {
      ...store.profiles[idx],
      ...input,
      privacy_settings: input.privacy_settings ?? store.profiles[idx].privacy_settings,
      updated_at: new Date().toISOString(),
    };
    store.profiles[idx] = updated;
    return updated;
  }

  async getRoommatePreferences(userId: string): Promise<RoommatePreferences> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const { data } = await supabase
          .from("roommate_preferences")
          .select("*")
          .eq("user_id", userId)
          .single();
        if (data) return data as RoommatePreferences;
      }
      return DEFAULT_PREFS(userId);
    }

    const store = getDemoStore();
    return (
      store.roommatePreferences.find((r) => r.user_id === userId) ??
      DEFAULT_PREFS(userId)
    );
  }

  async upsertRoommatePreferences(
    userId: string,
    input: RoommatePreferencesInput
  ): Promise<RoommatePreferences> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new Error("Supabase unavailable");
      const { data, error } = await supabase
        .from("roommate_preferences")
        .upsert(
          {
            user_id: userId,
            ...input,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        )
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return data as RoommatePreferences;
    }

    const store = getDemoStore();
    const idx = store.roommatePreferences.findIndex((r) => r.user_id === userId);
    const record: RoommatePreferences = {
      id: idx >= 0 ? store.roommatePreferences[idx].id : `rp-${userId}`,
      user_id: userId,
      ...input,
      updated_at: new Date().toISOString(),
    };
    if (idx >= 0) {
      store.roommatePreferences[idx] = record;
    } else {
      store.roommatePreferences.push(record);
    }
    return record;
  }

  async getPropertyPreferences(userId: string): Promise<PropertyPreferences | null> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return null;
      const { data } = await supabase
        .from("property_preferences")
        .select("*")
        .eq("user_id", userId)
        .single();
      return (data as PropertyPreferences | null) ?? null;
    }
    const store = getDemoStore();
    return store.propertyPreferences.find((p) => p.user_id === userId) ?? null;
  }

  async upsertPropertyPreferences(
    userId: string,
    input: PropertyPreferencesInput
  ): Promise<PropertyPreferences> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new Error("Supabase unavailable");
      const { data, error } = await supabase
        .from("property_preferences")
        .upsert(
          {
            user_id: userId,
            ...input,
            move_in_date: input.move_in_date ?? null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        )
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return data as PropertyPreferences;
    }

    const store = getDemoStore();
    const idx = store.propertyPreferences.findIndex((p) => p.user_id === userId);
    const record: PropertyPreferences = {
      id: idx >= 0 ? store.propertyPreferences[idx].id : `pp-${userId}`,
      user_id: userId,
      ...input,
      move_in_date: input.move_in_date ?? null,
      updated_at: new Date().toISOString(),
    };
    if (idx >= 0) {
      store.propertyPreferences[idx] = record;
    } else {
      store.propertyPreferences.push(record);
    }
    return record;
  }

  async listFlatmateBundles(excludeUserId?: string): Promise<FlatmateProfileBundle[]> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return [];
      const { data: profiles } = await supabase
        .from("profiles")
        .select("*")
        .in("role", ["flat_seeker", "existing_flatmate"]);
      const { data: prefs } = await supabase.from("roommate_preferences").select("*");
      const { data: vers } = await supabase.from("verifications").select("*");

      const prefMap = new Map((prefs ?? []).map((r) => [r.user_id, r]));
      const verMap = new Map((vers ?? []).map((v) => [v.user_id, v]));

      return ((profiles ?? []) as UserProfile[])
        .filter((p) => p.id !== excludeUserId)
        .map((profile) => ({
          profile,
          preferences:
            (prefMap.get(profile.id) as RoommatePreferences | undefined) ??
            DEFAULT_PREFS(profile.id),
          verification:
            (verMap.get(profile.id) as VerificationRecord | undefined) ??
            DEFAULT_VERIFICATION(profile.id),
        }));
    }

    const store = getDemoStore();
    return store.profiles
      .filter(
        (p) =>
          (p.role === "flat_seeker" || p.role === "existing_flatmate") &&
          p.id !== excludeUserId
      )
      .map((profile) => ({
        profile,
        preferences:
          store.roommatePreferences.find((r) => r.user_id === profile.id) ??
          DEFAULT_PREFS(profile.id),
        verification:
          store.verifications.find((v) => v.user_id === profile.id) ??
          DEFAULT_VERIFICATION(profile.id),
      }));
  }

  async getBundleByUserId(userId: string): Promise<FlatmateProfileBundle | null> {
    const profile = await this.getById(userId);
    if (!profile) return null;
    const preferences = await this.getRoommatePreferences(userId);
    const store = getDemoStore();
    const verification =
      store.verifications.find((v) => v.user_id === userId) ??
      DEFAULT_VERIFICATION(userId);
    return { profile, preferences, verification };
  }
}
