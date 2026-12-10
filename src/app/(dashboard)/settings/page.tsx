"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock } from "lucide-react";
import { Button, Card, Input, Select } from "@/components/ui/primitives";
import type { UserProfile, UserRole } from "@/types/domain";

export default function SettingsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((j) => setProfile(j.data?.profile ?? null));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: {
            full_name: profile.full_name,
            role: profile.role,
            secondary_roles: profile.secondary_roles,
            age: profile.age,
            gender: profile.gender,
            privacy_settings: profile.privacy_settings,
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

  if (!profile) {
    return <Card className="p-6 text-sm text-[#5a6672]">Loading settings...</Card>;
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Account &amp; Privacy Settings</h1>
        <p className="text-sm text-[#5a6672] mt-1">
          Control what information is publicly visible on your flatmate profile and
          manage multi-role capabilities.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card className="p-5 space-y-4">
          <h2 className="text-base font-semibold">Profile &amp; Roles</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Full Name</label>
              <Input
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Primary Role</label>
              <Select
                value={profile.role}
                onChange={(e) =>
                  setProfile({ ...profile, role: e.target.value as UserRole })
                }
              >
                <option value="flat_seeker">Flat Seeker</option>
                <option value="existing_flatmate">Existing Flatmate</option>
                <option value="property_owner">Property Owner</option>
                <option value="property_broker">Property Broker</option>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Age</label>
              <Input
                type="number"
                value={profile.age ?? ""}
                onChange={(e) =>
                  setProfile({
                    ...profile,
                    age: e.target.value ? Number(e.target.value) : null,
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Gender (optional)</label>
              <Input
                value={profile.gender ?? ""}
                onChange={(e) => setProfile({ ...profile, gender: e.target.value || null })}
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs pt-2 cursor-pointer">
            <input
              type="checkbox"
              checked={profile.secondary_roles.includes("property_owner")}
              onChange={(e) => {
                const next = e.target.checked
                  ? Array.from(new Set([...profile.secondary_roles, "property_owner" as UserRole]))
                  : profile.secondary_roles.filter((r) => r !== "property_owner");
                setProfile({ ...profile, secondary_roles: next });
              }}
            />
            Also allow listing properties (Secondary Role: Property Owner)
          </label>
        </Card>

        <Card className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#245c4b]" />
            <h2 className="text-base font-semibold">Privacy Controls</h2>
          </div>
          <p className="text-xs text-[#5a6672]">
            These settings are enforced server-side before returning your profile to other users.
          </p>
          <div className="space-y-2 text-sm">
            {[
              { key: "show_age", label: "Show my age on public profile" },
              { key: "show_gender", label: "Show my gender on public profile" },
              { key: "show_workplace", label: "Show my college or workplace" },
              { key: "show_phone", label: "Show phone number to accepted connections" },
            ].map((item) => (
              <label key={item.key} className="flex items-center gap-2.5 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={
                    profile.privacy_settings[
                      item.key as keyof typeof profile.privacy_settings
                    ]
                  }
                  onChange={(e) =>
                    setProfile({
                      ...profile,
                      privacy_settings: {
                        ...profile.privacy_settings,
                        [item.key]: e.target.checked,
                      },
                    })
                  }
                />
                {item.label}
              </label>
            ))}
          </div>
        </Card>

        <div className="flex items-center justify-between">
          {saved ? (
            <span className="flex items-center gap-1.5 text-xs text-[#067647]">
              <CheckCircle2 className="h-4 w-4" />
              Settings updated!
            </span>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
