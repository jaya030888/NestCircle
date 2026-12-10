import { getServerEnv } from "@/config/env";
import { getGeminiClient } from "./gemini-client";
import {
  extractedPreferencesSchema,
  type ExtractedPreferences,
  type PreferenceExtractionResult,
} from "./schemas";

const SYSTEM_PROMPT = `You are NestCircle AI, a warm and practical flatmate & property preference extraction assistant for India.
You understand English, Hindi (Devanagari or Romanized), and Hinglish naturally.

Extract structured flatmate and property preferences from the user's message.
Return ONLY valid JSON matching this exact structure:
{
  "budget_min": number | null,
  "budget_max": number | null,
  "preferred_city": string | null,
  "preferred_locations": string[],
  "smoking_preference": "non_smoker" | "outside_only" | "smoker" | "flexible" | null,
  "cleanliness_level": "high" | "medium" | "relaxed" | null,
  "noise_preference": "quiet" | "moderate" | "lively" | null,
  "sleeping_schedule": "early_bird" | "night_owl" | "flexible" | null,
  "food_preference": "veg" | "non_veg" | "eggetarian" | "vegan" | "flexible" | null,
  "guest_preference": "no_guests" | "occasional" | "frequent" | null,
  "pets_preference": "no_pets" | "pet_friendly" | "has_pet" | null,
  "lifestyle_tags": string[],
  "deal_breakers": string[],
  "strict_non_smoker": boolean,
  "strict_veg_only": boolean,
  "assistant_reply": string
}

Rules:
- Convert "7-8k" or "7k se 8k" into budget_min: 7000, budget_max: 8000.
- If user says "under 10k" or "max 10000", set budget_max: 10000 and budget_min: 5000.
- Map "saaf safai" / "neat" / "clean" -> cleanliness_level: "high".
- Map "shant" / "quiet" / "peaceful" / "no noise" -> noise_preference: "quiet".
- Map "no smoking" / "non-smoker" / "smoke nahi" -> smoking_preference: "non_smoker", strict_non_smoker: true.
- Keep assistant_reply friendly, concise (1-2 sentences), and in the same language style as the user.`;

/**
 * Deterministic fallback parser for English/Hindi/Hinglish when GEMINI_API_KEY
 * is not configured (explicitly marked as demo_fallback).
 */
export function parsePreferencesFallback(input: string): ExtractedPreferences {
  const text = input.toLowerCase();

  // Budget parsing: e.g. "7-8k", "7k-8k", "7000 to 9000", "under 10k"
  let budget_min: number | null = null;
  let budget_max: number | null = null;

  const rangeK = text.match(/(\d+(?:\.\d+)?)\s*(?:k|hazar)?\s*(?:-|to|se)\s*(\d+(?:\.\d+)?)\s*k/);
  const rangeNum = text.match(/(\d{4,6})\s*(?:-|to|se)\s*(\d{4,6})/);
  const singleK = text.match(/(?:under|max|budget|around|approx)?\s*(\d+(?:\.\d+)?)\s*k\b/);

  if (rangeK) {
    budget_min = Math.round(parseFloat(rangeK[1]) * 1000);
    budget_max = Math.round(parseFloat(rangeK[2]) * 1000);
  } else if (rangeNum) {
    budget_min = parseInt(rangeNum[1], 10);
    budget_max = parseInt(rangeNum[2], 10);
  } else if (singleK) {
    const val = Math.round(parseFloat(singleK[1]) * 1000);
    budget_max = val;
    budget_min = Math.max(3000, val - 2000);
  }

  // City & Locations
  let preferred_city: string | null = null;
  if (text.includes("mumbai") || text.includes("powai")) preferred_city = "Mumbai";
  else if (
    text.includes("bengaluru") ||
    text.includes("bangalore") ||
    text.includes("koramangala") ||
    text.includes("hsr") ||
    text.includes("indiranagar") ||
    text.includes("btm")
  ) {
    preferred_city = "Bengaluru";
  }

  const knownLocations = [
    "Koramangala",
    "HSR Layout",
    "Indiranagar",
    "BTM Layout",
    "Bellandur",
    "Domlur",
    "Powai",
    "Chandivali",
  ];
  const preferred_locations = knownLocations.filter((loc) =>
    text.includes(loc.toLowerCase().split(" ")[0])
  );
  if (
    preferred_locations.length === 0 &&
    (text.includes("college") || text.includes("campus") || text.includes("university"))
  ) {
    preferred_locations.push("Near college");
  }

  const isNonSmoker =
    text.includes("non-smoker") ||
    text.includes("non smoker") ||
    text.includes("no smoking") ||
    text.includes("smoke nahi") ||
    text.includes("smoking nahi");

  const isClean =
    text.includes("clean") ||
    text.includes("neat") ||
    text.includes("saaf") ||
    text.includes("tidy");

  const isQuiet =
    text.includes("quiet") ||
    text.includes("shant") ||
    text.includes("peaceful") ||
    text.includes("no loud") ||
    text.includes("shor nahi");

  const isVeg =
    text.includes("veg only") ||
    text.includes("vegetarian") ||
    text.includes("shakahari") ||
    /\bveg\b/.test(text);

  const isEarlyBird = text.includes("early") || text.includes("morning") || text.includes("subah");
  const isNightOwl = text.includes("night owl") || text.includes("late night") || text.includes("raat");

  const deal_breakers: string[] = [];
  if (isNonSmoker) deal_breakers.push("smoking");
  if (isQuiet) deal_breakers.push("loud_noise");
  if (isClean) deal_breakers.push("messy_common_areas");

  const lifestyle_tags: string[] = [];
  if (text.includes("wfh") || text.includes("work from home")) lifestyle_tags.push("wfh_friendly");
  if (text.includes("study") || text.includes("college")) lifestyle_tags.push("studying");
  if (text.includes("cook") || text.includes("khana")) lifestyle_tags.push("home_cooking");

  return extractedPreferencesSchema.parse({
    budget_min,
    budget_max,
    preferred_city,
    preferred_locations,
    smoking_preference: isNonSmoker ? "non_smoker" : null,
    cleanliness_level: isClean ? "high" : null,
    noise_preference: isQuiet ? "quiet" : null,
    sleeping_schedule: isEarlyBird ? "early_bird" : isNightOwl ? "night_owl" : null,
    food_preference: isVeg ? "veg" : null,
    guest_preference: text.includes("no guest") ? "no_guests" : null,
    pets_preference: text.includes("no pet") ? "no_pets" : text.includes("pet") ? "pet_friendly" : null,
    lifestyle_tags,
    deal_breakers,
    strict_non_smoker: isNonSmoker,
    strict_veg_only: text.includes("strict veg") || text.includes("veg only"),
    assistant_reply:
      "Maine aapki preferences extract kar li hain! Please review and edit any field below before saving to your profile.",
  });
}

export async function extractPreferencesFromText(
  message: string
): Promise<PreferenceExtractionResult> {
  const client = getGeminiClient();
  const env = getServerEnv();

  if (!client) {
    return {
      extracted: parsePreferencesFallback(message),
      source: "demo_fallback",
      model: "deterministic-hinglish-fallback",
    };
  }

  try {
    const response = await client.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: `${SYSTEM_PROMPT}\n\nUser input: """${message}"""`,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const rawText = response.text ?? "";
    const jsonParsed = JSON.parse(rawText);
    const validated = extractedPreferencesSchema.parse(jsonParsed);

    return {
      extracted: validated,
      source: "gemini",
      model: env.GEMINI_MODEL,
    };
  } catch (err) {
    console.error("[NestCircle AI] Gemini extraction failed, using fallback:", err);
    return {
      extracted: parsePreferencesFallback(message),
      source: "demo_fallback",
      model: "deterministic-hinglish-fallback",
    };
  }
}
