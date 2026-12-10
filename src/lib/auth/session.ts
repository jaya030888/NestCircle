import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoStore } from "@/lib/demo/store";
import type { UserProfile } from "@/types/domain";

export const DEMO_COOKIE_NAME = "nc_demo_user_id";

export interface AuthSession {
  userId: string;
  email: string;
  isDemoMode: boolean;
  profile: UserProfile | null;
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    return {
      userId: user.id,
      email: user.email ?? "",
      isDemoMode: false,
      profile: (profile as UserProfile | null) ?? null,
    };
  }

  // Explicit Demo Mode fallback when Supabase is not configured
  const cookieStore = await cookies();
  const demoUserId = cookieStore.get(DEMO_COOKIE_NAME)?.value;
  if (!demoUserId) return null;

  const store = getDemoStore();
  const profile = store.profiles.find((p) => p.id === demoUserId) ?? null;
  if (!profile) return null;

  return {
    userId: profile.id,
    email: profile.email,
    isDemoMode: true,
    profile,
  };
}

export async function requireSession(): Promise<AuthSession> {
  const session = await getCurrentSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
