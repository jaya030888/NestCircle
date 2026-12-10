import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional().or(z.literal("")),
  NEXT_PUBLIC_APP_URL: z.string().url().optional().or(z.literal("")),
  NEXT_PUBLIC_APP_NAME: z.string().optional().or(z.literal("")),
  NEXT_PUBLIC_DEMO_MODE: z.string().optional().or(z.literal("")),
});

const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional().or(z.literal("")),
  GEMINI_API_KEY: z.string().optional().or(z.literal("")),
  GEMINI_MODEL: z.string().optional().or(z.literal("")),
});

export function getPublicEnv() {
  const parsed = publicEnvSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_DEMO_MODE: process.env.NEXT_PUBLIC_DEMO_MODE,
  });

  if (!parsed.success) {
    return {
      NEXT_PUBLIC_SUPABASE_URL: "",
      NEXT_PUBLIC_SUPABASE_ANON_KEY: "",
      NEXT_PUBLIC_APP_URL: "http://localhost:3000",
      NEXT_PUBLIC_APP_NAME: "NestCircle",
      NEXT_PUBLIC_DEMO_MODE: "false",
    };
  }
  return parsed.data;
}

export function getServerEnv() {
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    return {
      ...getPublicEnv(),
      SUPABASE_SERVICE_ROLE_KEY: "",
      GEMINI_API_KEY: "",
      GEMINI_MODEL: "gemini-2.5-flash",
    };
  }
  return {
    ...parsed.data,
    GEMINI_MODEL: parsed.data.GEMINI_MODEL || "gemini-2.5-flash",
  };
}

export function isSupabaseConfigured(): boolean {
  const env = getPublicEnv();
  if (env.NEXT_PUBLIC_DEMO_MODE === "true") return false;
  return Boolean(
    env.NEXT_PUBLIC_SUPABASE_URL &&
      env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      !env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-id")
  );
}

export function isGeminiConfigured(): boolean {
  const env = getServerEnv();
  if (env.NEXT_PUBLIC_DEMO_MODE === "true") return false;
  return Boolean(
    env.GEMINI_API_KEY && !env.GEMINI_API_KEY.includes("your-gemini-api-key")
  );
}
