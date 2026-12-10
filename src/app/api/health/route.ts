import { isGeminiConfigured, isSupabaseConfigured } from "@/config/env";
import { ok } from "@/lib/utils/api-response";

export async function GET() {
  return ok({
    status: "healthy",
    databaseMode: isSupabaseConfigured() ? "supabase" : "demo_memory",
    aiMode: isGeminiConfigured() ? "gemini" : "demo_fallback",
    timestamp: new Date().toISOString(),
  });
}
