import { GoogleGenAI } from "@google/genai";
import { getServerEnv, isGeminiConfigured } from "@/config/env";

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (!isGeminiConfigured()) {
    return null;
  }
  if (!cachedClient) {
    const env = getServerEnv();
    cachedClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY! });
  }
  return cachedClient;
}
