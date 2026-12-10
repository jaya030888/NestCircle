import { cookies } from "next/headers";
import { z } from "zod";
import { isSupabaseConfigured } from "@/config/env";
import { DEMO_COOKIE_NAME } from "@/lib/auth/session";
import { getDemoStore } from "@/lib/demo/store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  try {
    const body = loginSchema.parse(await req.json());

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return fail("Supabase client unavailable", 500);
      const { data, error } = await supabase.auth.signInWithPassword({
        email: body.email,
        password: body.password,
      });
      if (error || !data.user) {
        return fail(error?.message ?? "Invalid credentials", 401);
      }
      return ok({ userId: data.user.id, email: data.user.email, mode: "supabase" });
    }

    // Explicit Demo Mode login
    const store = getDemoStore();
    const emailKey = body.email.toLowerCase();
    const profile = store.profiles.find((p) => p.email.toLowerCase() === emailKey);
    const expectedPassword = store.demoPasswords[emailKey];

    if (!profile || !expectedPassword || expectedPassword !== body.password) {
      return fail(
        "Invalid demo email or password. Try a quick-login demo account or register.",
        401
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(DEMO_COOKIE_NAME, profile.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return ok({ userId: profile.id, email: profile.email, role: profile.role, mode: "demo" });
  } catch (err) {
    return handleApiError(err);
  }
}
