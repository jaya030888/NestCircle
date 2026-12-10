import { cookies } from "next/headers";
import { isSupabaseConfigured } from "@/config/env";
import { DEMO_COOKIE_NAME } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ok } from "@/lib/utils/api-response";

export async function POST() {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase?.auth.signOut();
  }
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_COOKIE_NAME);
  return ok({ loggedOut: true });
}
