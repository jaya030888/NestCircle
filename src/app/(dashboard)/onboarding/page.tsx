"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";
import type { RoommatePreferences, UserProfile } from "@/types/domain";

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [prefs, setPrefs] = useState<RoommatePreferences | null>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((j) => {
        setProfile(j.data?.profile ?? null);
        setPrefs(j.data?.roommatePreferences ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || !prefs) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            full_name: profile.full_name,
            age: profile.age,
            gender: profile.gender,
            occupation: profile.occupation,
            workplace_or_college: profile.workplace_or_college,
            preferred_city: profile.preferred_city,
            preferred_locations: profile.preferred_locations,
            budget_min: profile.budget_min,
            budget_max: profile.budget_max,
            move_in_date: profile.move_in_date,
            preferred_property_type: profile.preferred_property_type,
            short_intro: profile.short_intro,
            onboarding_completed: true,
          },
          roommatePreferences: {
            food_preference: prefs.food_preference,
            smoking_preference: prefs.smoking_preference,
            sleeping_schedule: prefs.sleeping_schedule,
            cleanliness_level: prefs.cleanliness_level,
            noise_preference: prefs.noise_preference,
            guest_preference: prefs.guest_preference,
            pets_preference: prefs.pets_preference,
            lifestyle_tags: prefs.lifestyle_tags,
            deal_breakers: prefs.deal_breakers,
            hard_constraints: prefs.hard_constraints,
          },
        }),
      });
      if (res.ok) {
        setSaved(true);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading || !profile || !prefs) {
    return <Card className="p-6 text-sm text-[#4e5a66]">Loading profile...</Card>;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile Onboarding</h1>
        <p className="text-sm text-[#4e5a66] mt-1">
          Set your budget, locations, lifestyle preferences, and hard deal-breakers.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-5 space-y-4">
          <h2 className="text-base font-semibold">Basic Details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Full Name</label>
              <Input
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Occupation</label>
              <Input
                value={profile.occupation ?? ""}
                onChange={(e) => setProfile({ ...profile, occupation: e.target.value })}
                placeholder="e.g. Software Engineer / Student"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">College / Workplace</label>
              <Input
                value={profile.workplace_or_college ?? ""}
                onChange={(e) =>
                  setProfile({ ...profile, workplace_or_college: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Preferred City</label>
              <Select
                value={profile.preferred_city}
                onChange={(e) =>
                  setProfile({ ...profile, preferred_city: e.target.value })
                }
              >
                <option value="Bengaluru">Bengaluru</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Pune">Pune</option>
                <option value="Delhi NCR">Delhi NCR</option>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Min Budget (₹)</label>
              <Input
                type="number"
                value={profile.budget_min}
                onChange={(e) =>
                  setProfile({ ...profile, budget_min: Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Max Budget (₹)</label>
              <Input
                type="number"
                value={profile.budget_max}
                onChange={(e) =>
                  setProfile({ ...profile, budget_max: Number(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#3f4b57]">
              Preferred Localities (comma-separated)
            </label>
            <Input
              value={profile.preferred_locations.join(", ")}
              onChange={(e) =>
                setProfile({
                  ...profile,
                  preferred_locations: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#3f4b57]">Short Intro</label>
            <Textarea
              rows={2}
              value={profile.short_intro ?? ""}
              onChange={(e) => setProfile({ ...profile, short_intro: e.target.value })}
            />
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="text-base font-semibold">Lifestyle &amp; Hard Constraints</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Food</label>
              <Select
                value={prefs.food_preference}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    food_preference: e.target.value as RoommatePreferences["food_preference"],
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
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Smoking</label>
              <Select
                value={prefs.smoking_preference}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    smoking_preference: e.target.value as RoommatePreferences["smoking_preference"],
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
              <label className="text-xs font-medium text-[#3f4b57]">Sleep Schedule</label>
              <Select
                value={prefs.sleeping_schedule}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    sleeping_schedule: e.target.value as RoommatePreferences["sleeping_schedule"],
                  })
                }
              >
                <option value="early_bird">Early Bird</option>
                <option value="night_owl">Night Owl</option>
                <option value="flexible">Flexible</option>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Cleanliness</label>
              <Select
                value={prefs.cleanliness_level}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    cleanliness_level: e.target.value as RoommatePreferences["cleanliness_level"],
                  })
                }
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="relaxed">Relaxed</option>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Noise</label>
              <Select
                value={prefs.noise_preference}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    noise_preference: e.target.value as RoommatePreferences["noise_preference"],
                  })
                }
              >
                <option value="quiet">Quiet</option>
                <option value="moderate">Moderate</option>
                <option value="lively">Lively</option>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Guests</label>
              <Select
                value={prefs.guest_preference}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    guest_preference: e.target.value as RoommatePreferences["guest_preference"],
                  })
                }
              >
                <option value="no_guests">No Guests</option>
                <option value="occasional">Occasional</option>
                <option value="frequent">Frequent</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 pt-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.hard_constraints.strict_non_smoker}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    hard_constraints: {
                      ...prefs.hard_constraints,
                      strict_non_smoker: e.target.checked,
                    },
                  })
                }
              />
              Strict Non-Smoker (Hard Filter)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.hard_constraints.strict_veg_only}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    hard_constraints: {
                      ...prefs.hard_constraints,
                      strict_veg_only: e.target.checked,
                    },
                  })
                }
              />
              Vegetarian Kitchen Only (Hard Filter)
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={prefs.hard_constraints.strict_no_pets}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    hard_constraints: {
                      ...prefs.hard_constraints,
                      strict_no_pets: e.target.checked,
                    },
                  })
                }
              />
              No Pets (Hard Filter)
            </label>
          </div>
        </Card>

        <div className="flex items-center justify-between">
          {saved ? (
            <span className="flex items-center gap-1.5 text-xs text-[#2c3b00]">
              <CheckCircle2 className="h-4 w-4" />
              Profile &amp; preferences saved!
            </span>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Onboarding"}
          </Button>
        </div>
      </form>
    </div>
  );
}
