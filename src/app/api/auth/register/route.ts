import { cookies } from "next/headers";
import { z } from "zod";
import { isSupabaseConfigured } from "@/config/env";
import { DEMO_COOKIE_NAME } from "@/lib/auth/session";
import { getDemoStore } from "@/lib/demo/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { userRoleSchema } from "@/modules/profiles/schemas";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";
import type { UserProfile } from "@/types/domain";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(100),
  full_name: z.string().min(2).max(100),
  role: userRoleSchema,
  preferred_city: z.string().min(2).max(60).default("Bengaluru"),
});

export async function POST(req: Request) {
  try {
    const body = registerSchema.parse(await req.json());

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return fail("Supabase unavailable", 500);

      const { data, error } = await supabase.auth.signUp({
        email: body.email,
        password: body.password,
        options: {
          data: { full_name: body.full_name, role: body.role },
        },
      });
      if (error || !data.user) {
        return fail(error?.message ?? "Registration failed", 400);
      }

      await supabase.from("profiles").insert({
        id: data.user.id,
        email: body.email,
        full_name: body.full_name,
        role: body.role,
        preferred_city: body.preferred_city,
      });

      return ok({ userId: data.user.id, email: body.email, mode: "supabase" }, 201);
    }

    // Demo Mode Registration
    const store = getDemoStore();
    const emailKey = body.email.toLowerCase();
    if (store.profiles.some((p) => p.email.toLowerCase() === emailKey)) {
      return fail("An account with this email already exists", 409);
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const newProfile: UserProfile = {
      id,
      email: body.email,
      full_name: body.full_name,
      avatar_url: null,
      role: body.role,
      secondary_roles: [],
      age: null,
      gender: null,
      occupation: null,
      workplace_or_college: null,
      preferred_city: body.preferred_city,
      preferred_locations: [],
      budget_min: 5000,
      budget_max: 15000,
      move_in_date: null,
      preferred_property_type: "apartment",
      short_intro: null,
      privacy_settings: {
        show_gender: false,
        show_age: true,
        show_workplace: true,
        show_phone: false,
      },
      onboarding_completed: false,
      is_demo: true,
      created_at: now,
      updated_at: now,
    };

    store.profiles.push(newProfile);
    store.demoPasswords[emailKey] = body.password;

    const cookieStore = await cookies();
    cookieStore.set(DEMO_COOKIE_NAME, id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return ok({ userId: id, email: body.email, role: body.role, mode: "demo" }, 201);
  } catch (err) {
    return handleApiError(err);
  }
}
