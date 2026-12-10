import { cookies } from "next/headers";
import { z } from "zod";
import { isSupabaseConfigured } from "@/config/env";
import { DEMO_COOKIE_NAME } from "@/lib/auth/session";
import { getDemoStore } from "@/lib/demo/store";
import { fail, handleApiError, ok } from "@/lib/utils/api-response";

const switchSchema = z.object({
  userId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    if (isSupabaseConfigured()) {
      return fail("Demo switcher is disabled when Supabase Auth is active", 403);
    }
    const { userId } = switchSchema.parse(await req.json());
    const store = getDemoStore();
    const profile = store.profiles.find((p) => p.id === userId);
    if (!profile) {
      return fail("Demo user not found", 404);
    }

    const cookieStore = await cookies();
    cookieStore.set(DEMO_COOKIE_NAME, profile.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return ok({ userId: profile.id, full_name: profile.full_name, role: profile.role });
  } catch (err) {
    return handleApiError(err);
  }
}
