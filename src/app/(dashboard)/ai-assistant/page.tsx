"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Bot, CheckCircle2, Mic, MicOff, Send, Sparkles } from "lucide-react";
import { Badge, Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import type { ExtractedPreferences } from "@/modules/ai/schemas";

const SAMPLE_PROMPTS = [
  "Mujhe college ke paas flat chahiye. Budget 7-8k hai. I prefer someone clean, non-smoker and quiet at night.",
  "Koramangala ya HSR mein 2BHK chahiye, budget 6k se 7.5k. Veg food, early bird, saaf safai pasand hai.",
  "Looking for a quiet, WFH-friendly flatmate near Indiranagar under 12k. No smoking.",
];

export default function AIAssistantPage() {
  const router = useRouter();
  const [input, setInput] = useState(SAMPLE_PROMPTS[0]);
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [source, setSource] = useState<"gemini" | "demo_fallback" | null>(null);
  const [reply, setReply] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<ExtractedPreferences | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function startVoiceInput() {
    const win = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Recognition) {
      setError("Browser speech recognition is not supported here. Please type your message.");
      return;
    }

    setError(null);
    const rec = new Recognition();
    rec.lang = "en-IN";
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  }

  async function handleExtract(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/ai/extract-preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Extraction failed");
        return;
      }
      setExtracted(json.data.extracted);
      setReply(json.data.extracted.assistant_reply);
      setSource(json.data.source);
    } catch {
      setError("Network error calling NestCircle AI.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSavePreferences() {
    if (!extracted) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            preferred_city: extracted.preferred_city ?? "Bengaluru",
            preferred_locations: extracted.preferred_locations,
            budget_min: extracted.budget_min ?? 5000,
            budget_max: extracted.budget_max ?? 12000,
            onboarding_completed: true,
          },
          roommatePreferences: {
            food_preference: extracted.food_preference ?? "flexible",
            smoking_preference: extracted.smoking_preference ?? "non_smoker",
            sleeping_schedule: extracted.sleeping_schedule ?? "flexible",
            cleanliness_level: extracted.cleanliness_level ?? "medium",
            noise_preference: extracted.noise_preference ?? "moderate",
            guest_preference: extracted.guest_preference ?? "occasional",
            pets_preference: extracted.pets_preference ?? "no_pets",
            lifestyle_tags: extracted.lifestyle_tags,
            deal_breakers: extracted.deal_breakers,
            hard_constraints: {
              strict_non_smoker: Boolean(extracted.strict_non_smoker),
              strict_max_budget: true,
              strict_veg_only: Boolean(extracted.strict_veg_only),
              strict_no_pets: extracted.pets_preference === "no_pets",
            },
          },
        }),
      });
      if (!res.ok) {
        const j = await res.json();
        setError(j.error ?? "Failed to save preferences");
        return;
      }
      setSavedMsg("Preferences saved! Your flatmate & combined recommendations are updated.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="flex items-center gap-2">
          <Bot className="h-6 w-6 text-[#226192]" />
          <h1 className="text-2xl font-semibold tracking-tight">
            NestCircle AI Assistant
          </h1>
        </div>
        <p className="text-sm text-[#5a6672] mt-1">
          Describe your ideal flat &amp; flatmate in English, Hindi, or Hinglish. Review
          and edit the structured preferences before saving.
        </p>
      </div>

      {/* Prompt Input Card */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setInput(sample)}
              className="rounded-full border border-[#dcd6ca] bg-[#faf8f4] px-3 py-1 text-xs text-[#3f4b57] hover:bg-[#efe9dc] cursor-pointer text-left"
            >
              Sample {idx + 1}
            </button>
          ))}
        </div>

        <form onSubmit={handleExtract} className="space-y-3">
          <Textarea
            rows={3}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. Mujhe Koramangala mein 7-8k budget ka quiet flat chahiye, non-smoker flatmate..."
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={startVoiceInput}
            >
              {listening ? (
                <>
                  <MicOff className="h-4 w-4 text-[#cb0e31]" />
                  Listening...
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4" />
                  Voice Input
                </>
              )}
            </Button>

            <Button type="submit" disabled={loading || input.trim().length < 3}>
              <Send className="h-4 w-4" />
              {loading ? "Extracting..." : "Extract Preferences"}
            </Button>
          </div>
        </form>

        {error && (
          <p className="text-xs text-[#cb0e31] bg-[#fef3f2] border border-[#fecdca] rounded-lg p-3">
            {error}
          </p>
        )}
      </Card>

      {/* AI Reply + Editable Structured Preferences */}
      {extracted && (
        <Card className="p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#226192]" />
              <h2 className="text-base font-semibold">Extracted Preferences</h2>
            </div>
            <Badge variant={source === "gemini" ? "success" : "warning"}>
              {source === "gemini"
                ? "Powered by Gemini"
                : "Demo Fallback Parser (No Gemini Key)"}
            </Badge>
          </div>

          {reply && (
            <div className="rounded-lg bg-[#e6eff7] border border-[#c4dcd2] p-3 text-sm text-[#1a4b73]">
              {reply}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">
                Min Budget (₹/mo)
              </label>
              <Input
                type="number"
                value={extracted.budget_min ?? 5000}
                onChange={(e) =>
                  setExtracted({
                    ...extracted,
                    budget_min: Number(e.target.value),
                  })
                }
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">
                Max Budget (₹/mo)
              </label>
              <Input
                type="number"
                value={extracted.budget_max ?? 10000}
                onChange={(e) =>
                  setExtracted({
                    ...extracted,
                    budget_max: Number(e.target.value),
                  })
                }
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">City</label>
              <Input
                value={extracted.preferred_city ?? "Bengaluru"}
                onChange={(e) =>
                  setExtracted({ ...extracted, preferred_city: e.target.value })
                }
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">
                Preferred Locations (comma-separated)
              </label>
              <Input
                value={extracted.preferred_locations.join(", ")}
                onChange={(e) =>
                  setExtracted({
                    ...extracted,
                    preferred_locations: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Smoking</label>
              <Select
                value={extracted.smoking_preference ?? "non_smoker"}
                onChange={(e) =>
                  setExtracted({
                    ...extracted,
                    smoking_preference: e.target.value as ExtractedPreferences["smoking_preference"],
                  })
                }
              >
                <option value="non_smoker">Non-smoker</option>
                <option value="outside_only">Outside only</option>
                <option value="smoker">Smoker</option>
                <option value="flexible">Flexible</option>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Cleanliness</label>
              <Select
                value={extracted.cleanliness_level ?? "high"}
                onChange={(e) =>
                  setExtracted({
                    ...extracted,
                    cleanliness_level: e.target.value as ExtractedPreferences["cleanliness_level"],
                  })
                }
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="relaxed">Relaxed</option>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Noise Level</label>
              <Select
                value={extracted.noise_preference ?? "quiet"}
                onChange={(e) =>
                  setExtracted({
                    ...extracted,
                    noise_preference: e.target.value as ExtractedPreferences["noise_preference"],
                  })
                }
              >
                <option value="quiet">Quiet</option>
                <option value="moderate">Moderate</option>
                <option value="lively">Lively</option>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Food</label>
              <Select
                value={extracted.food_preference ?? "flexible"}
                onChange={(e) =>
                  setExtracted({
                    ...extracted,
                    food_preference: e.target.value as ExtractedPreferences["food_preference"],
                  })
                }
              >
                <option value="veg">Vegetarian</option>
                <option value="non_veg">Non-Vegetarian</option>
                <option value="eggetarian">Eggetarian</option>
                <option value="vegan">Vegan</option>
                <option value="flexible">Flexible</option>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="text-xs text-[#5a6672]">
              Deal-breakers:{" "}
              {extracted.deal_breakers.length > 0
                ? extracted.deal_breakers.join(", ")
                : "None specified"}
            </div>
            <Button onClick={handleSavePreferences} disabled={saving}>
              {saving ? "Saving..." : "Save to My Profile"}
            </Button>
          </div>

          {savedMsg && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-[#abefc6] bg-[#ecfdf3] p-3 text-xs text-[#2c3b00]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                {savedMsg}
              </span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => router.push("/recommendations")}
              >
                View Matches
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
