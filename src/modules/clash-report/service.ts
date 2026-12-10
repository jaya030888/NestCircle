import { z } from "zod";
import { getServerEnv } from "@/config/env";
import { getDemoStore } from "@/lib/demo/store";
import { getGeminiClient } from "@/modules/ai/gemini-client";
import type {
  ClashConflict,
  ClashReport,
  FlatmateProfileBundle,
  HouseRule,
} from "@/types/domain";

const aiClashSchema = z.object({
  conflicts: z.array(
    z.object({
      area: z.string(),
      severity: z.enum(["low", "medium", "high"]),
      userAStance: z.string(),
      userBStance: z.string(),
      explanation: z.string(),
      suggestedResolution: z.string(),
    })
  ),
  rules: z.array(
    z.object({
      title: z.string(),
      category: z.enum([
        "quiet_hours",
        "cleaning",
        "guests",
        "kitchen",
        "expenses",
        "other",
      ]),
      rule_text: z.string(),
    })
  ),
});

export class ClashReportService {
  async generateReport(
    userA: FlatmateProfileBundle,
    userB: FlatmateProfileBundle
  ): Promise<ClashReport> {
    const sharedPreferences: string[] = [];
    const conflicts: ClashConflict[] = [];
    const rulesDraft: Array<Omit<HouseRule, "id" | "clash_report_id" | "is_accepted_a" | "is_accepted_b" | "created_by">> = [];

    const a = userA.preferences;
    const b = userB.preferences;

    if (a.smoking_preference === b.smoking_preference) {
      sharedPreferences.push(`Both ${a.smoking_preference.replace(/_/g, " ")}`);
    }

    if (a.cleanliness_level === b.cleanliness_level) {
      sharedPreferences.push(`Matching ${a.cleanliness_level} cleanliness expectation`);
    } else {
      conflicts.push({
        area: "Cleanliness & Chores",
        severity:
          (a.cleanliness_level === "high" && b.cleanliness_level === "relaxed") ||
          (b.cleanliness_level === "high" && a.cleanliness_level === "relaxed")
            ? "high"
            : "medium",
        userAStance: a.cleanliness_level,
        userBStance: b.cleanliness_level,
        explanation: `${userA.profile.full_name} expects ${a.cleanliness_level} cleanliness while ${userB.profile.full_name} prefers a ${b.cleanliness_level} approach.`,
        suggestedResolution:
          "Agree on a 15-minute Sunday reset for kitchen & bathroom, and keep dishes washed within 2 hours of meals.",
      });
    }

    if (
      a.noise_preference !== b.noise_preference ||
      (a.sleeping_schedule !== b.sleeping_schedule &&
        a.sleeping_schedule !== "flexible" &&
        b.sleeping_schedule !== "flexible")
    ) {
      conflicts.push({
        area: "Quiet Hours & Sleep Schedule",
        severity:
          a.noise_preference === "quiet" && b.noise_preference === "lively"
            ? "high"
            : "medium",
        userAStance: `${a.sleeping_schedule.replace(/_/g, " ")}, ${a.noise_preference} noise`,
        userBStance: `${b.sleeping_schedule.replace(/_/g, " ")}, ${b.noise_preference} noise`,
        explanation: `${userA.profile.full_name} prefers ${a.noise_preference} evenings (${a.sleeping_schedule.replace(/_/g, " ")}), whereas ${userB.profile.full_name} is ${b.sleeping_schedule.replace(/_/g, " ")} with ${b.noise_preference} activity.`,
        suggestedResolution:
          "Observe quiet hours from 10:30 PM to 7:00 AM on weekdays; use headphones for late-night calls or music.",
      });
    } else {
      sharedPreferences.push("Aligned sleep schedule and noise comfort");
    }

    if (a.guest_preference !== b.guest_preference) {
      conflicts.push({
        area: "Guests & Visitors",
        severity:
          (a.guest_preference === "no_guests" && b.guest_preference === "frequent") ||
          (b.guest_preference === "no_guests" && a.guest_preference === "frequent")
            ? "high"
            : "low",
        userAStance: a.guest_preference.replace(/_/g, " "),
        userBStance: b.guest_preference.replace(/_/g, " "),
        explanation: "Different expectations around how often friends or guests visit.",
        suggestedResolution:
          "Give a 24-hour heads-up in flat chat before inviting guests, and cap overnight stays at 2 nights/month.",
      });
    } else {
      sharedPreferences.push(`Same guest policy (${a.guest_preference.replace(/_/g, " ")})`);
    }

    if (a.food_preference !== b.food_preference && a.food_preference !== "flexible" && b.food_preference !== "flexible") {
      conflicts.push({
        area: "Kitchen & Food Habits",
        severity: a.food_preference === "veg" || b.food_preference === "veg" ? "medium" : "low",
        userAStance: a.food_preference,
        userBStance: b.food_preference,
        explanation: "Different dietary preferences in a shared kitchen.",
        suggestedResolution:
          "Keep separate designated shelves in the fridge and dedicated cookware if needed.",
      });
    } else {
      sharedPreferences.push("Compatible kitchen & food preferences");
    }

    // Default practical rules
    rulesDraft.push(
      {
        title: "Weekday Quiet Hours",
        category: "quiet_hours",
        rule_text:
          "Quiet hours from 10:30 PM to 7:00 AM on weeknights. Use headphones for calls, gaming, or music after 10:30 PM.",
      },
      {
        title: "Kitchen & Dishwashing",
        category: "kitchen",
        rule_text:
          "Rinse and wash personal cookware/dishes before sleeping; wipe kitchen counters after cooking.",
      },
      {
        title: "Shared Cleaning Roster",
        category: "cleaning",
        rule_text:
          "Alternate weekly sweeping/mopping of common living room and taking out trash every 2 days.",
      },
      {
        title: "Guest Notice Policy",
        category: "guests",
        rule_text:
          "Notify flatmate at least 12–24 hours before hosting friends; keep common spaces tidy when guests visit.",
      },
      {
        title: "Monthly Expense Split",
        category: "expenses",
        rule_text:
          "Settle rent, WiFi, electricity, and maid/cook bills by the 3rd of every month via shared ledger.",
      }
    );

    let generatedBy: "gemini" | "deterministic" = "deterministic";
    let finalConflicts = conflicts;
    let finalRules = rulesDraft;

    // Optional Gemini enrichment when configured
    const client = getGeminiClient();
    if (client) {
      try {
        const env = getServerEnv();
        const prompt = `Compare two flatmates and produce a Clash Report JSON with "conflicts" and "rules".
Flatmate A (${userA.profile.full_name}): ${JSON.stringify(a)}
Flatmate B (${userB.profile.full_name}): ${JSON.stringify(b)}
Return ONLY JSON matching { conflicts: [...], rules: [...] }.`;
        const res = await client.models.generateContent({
          model: env.GEMINI_MODEL,
          contents: prompt,
          config: { responseMimeType: "application/json", temperature: 0.3 },
        });
        const parsed = aiClashSchema.safeParse(JSON.parse(res.text ?? "{}"));
        if (parsed.success && parsed.data.rules.length > 0) {
          finalConflicts = parsed.data.conflicts;
          finalRules = parsed.data.rules;
          generatedBy = "gemini";
        }
      } catch {
        // Keep deterministic output on AI error
      }
    }

    const reportId = crypto.randomUUID();
    const harmonyPenalty = finalConflicts.reduce(
      (sum, c) => sum + (c.severity === "high" ? 16 : c.severity === "medium" ? 9 : 4),
      0
    );
    const overall_harmony_score = Math.max(40, 96 - harmonyPenalty);

    const rules: HouseRule[] = finalRules.map((r) => ({
      id: crypto.randomUUID(),
      clash_report_id: reportId,
      title: r.title,
      category: r.category,
      rule_text: r.rule_text,
      is_accepted_a: true,
      is_accepted_b: false,
      created_by: userA.profile.id,
    }));

    const report: ClashReport = {
      id: reportId,
      user_a_id: userA.profile.id,
      user_b_id: userB.profile.id,
      shared_preferences: sharedPreferences,
      conflicts: finalConflicts,
      overall_harmony_score,
      generated_by: generatedBy,
      rules,
      created_at: new Date().toISOString(),
    };

    const store = getDemoStore();
    store.clashReports.unshift(report);
    store.houseRules.push(...rules);
    return report;
  }

  listReportsForUser(userId: string): ClashReport[] {
    const store = getDemoStore();
    return store.clashReports.filter(
      (r) => r.user_a_id === userId || r.user_b_id === userId
    );
  }

  updateHouseRule(
    reportId: string,
    ruleId: string,
    userId: string,
    updates: { rule_text?: string; title?: string; toggle_accept?: boolean }
  ): ClashReport | null {
    const store = getDemoStore();
    const report = store.clashReports.find((r) => r.id === reportId);
    if (!report) return null;
    if (report.user_a_id !== userId && report.user_b_id !== userId) {
      throw new Error("FORBIDDEN");
    }

    const rule = report.rules.find((r) => r.id === ruleId);
    if (!rule) return null;
    if (updates.title) rule.title = updates.title;
    if (updates.rule_text) rule.rule_text = updates.rule_text;
    if (updates.toggle_accept) {
      if (report.user_a_id === userId) rule.is_accepted_a = !rule.is_accepted_a;
      if (report.user_b_id === userId) rule.is_accepted_b = !rule.is_accepted_b;
    }
    return report;
  }
}
