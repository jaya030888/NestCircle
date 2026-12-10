import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileWarning, ShieldCheck } from "lucide-react";
import { requireSession } from "@/lib/auth/session";
import { ProfileRepository } from "@/modules/profiles/repository";
import { sanitizePublicProfile } from "@/modules/profiles/service";
import { FlatmateMatchingService } from "@/modules/matching/flatmate-matching.service";
import { TrustService } from "@/modules/trust/service";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatINR, formatLabel } from "@/lib/utils/format";
import { FlatmateProfileActions } from "@/components/matching/FlatmateProfileActions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const repo = new ProfileRepository();
  const profile = await repo.getById(id);
  return {
    title: profile ? `${profile.full_name} | Flatmate Profile` : "Flatmate Profile",
    description: profile
      ? `View ${profile.full_name}'s lifestyle preferences, budget, and verification status on NestCircle.`
      : "Flatmate profile and compatibility breakdown on NestCircle.",
    robots: { index: false, follow: false },
  };
}

export default async function FlatmateProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await requireSession();
  const repo = new ProfileRepository();
  const trustService = new TrustService();

  const viewerBundle = await repo.getBundleByUserId(session.userId);
  const targetBundle = await repo.getBundleByUserId(id);
  if (!targetBundle) notFound();

  const safeProfile = sanitizePublicProfile(targetBundle.profile, session.userId);
  const match =
    viewerBundle && viewerBundle.profile.id !== id
      ? new FlatmateMatchingService().evaluatePair(viewerBundle, targetBundle)
      : null;

  const references = trustService.listReferencesForUser(id);
  const prefs = targetBundle.preferences;
  const ver = targetBundle.verification;

  return (
    <div className="max-w-4xl space-y-6">
      <Link
        href="/flatmates"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3f4b57] hover:text-[#16222f]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Flatmates
      </Link>

      <Card className="p-6 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-semibold">{safeProfile.full_name}</h1>
              {match && (
                <Badge variant={match.hardFilterPassed ? "success" : "danger"}>
                  {match.hardFilterPassed ? `${match.score}% Match` : "Hard Constraint Mismatch"}
                </Badge>
              )}
            </div>
            <p className="text-sm text-[#4e5a66]">
              {safeProfile.occupation ?? "Member"}
              {safeProfile.workplace_or_college
                ? ` • ${safeProfile.workplace_or_college}`
                : ""}
              {safeProfile.age ? ` • ${safeProfile.age} yrs` : ""}
              {safeProfile.gender ? ` • ${safeProfile.gender}` : ""}
            </p>
            <p className="text-xs text-[#4e5a66]">
              {safeProfile.preferred_city} • Localities:{" "}
              {safeProfile.preferred_locations.join(", ") || "Flexible"} • Budget{" "}
              {formatINR(safeProfile.budget_min)}–{formatINR(safeProfile.budget_max)}
            </p>
          </div>

          <FlatmateProfileActions targetUserId={safeProfile.id} />
        </div>

        {safeProfile.short_intro && (
          <p className="text-sm text-[#3f4b57] bg-[#f4f1ea] border border-[#dcd6ca] rounded-lg p-3.5">
            {safeProfile.short_intro}
          </p>
        )}

        {/* Lifestyle Grid */}
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          {[
            { label: "Food", value: formatLabel(prefs.food_preference) },
            { label: "Smoking", value: formatLabel(prefs.smoking_preference) },
            { label: "Sleep", value: formatLabel(prefs.sleeping_schedule) },
            { label: "Cleanliness", value: formatLabel(prefs.cleanliness_level) },
            { label: "Noise", value: formatLabel(prefs.noise_preference) },
            { label: "Guests", value: formatLabel(prefs.guest_preference) },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-[#dcd6ca] bg-white p-3"
            >
              <p className="text-[#4e5a66]">{item.label}</p>
              <p className="font-semibold text-[#16222f] mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>

        {/* Verification Badges */}
        <div className="border-t border-[#dcd6ca] pt-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <ShieldCheck className="h-4 w-4 text-[#226192]" />
            Verification Status{" "}
            {ver.is_simulated && (
              <Badge variant="warning">Simulated Demo Verification</Badge>
            )}
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge variant={ver.phone_status === "unverified" ? "neutral" : "success"}>
              Phone: {formatLabel(ver.phone_status)}
            </Badge>
            <Badge variant={ver.email_status === "unverified" ? "neutral" : "success"}>
              Email: {formatLabel(ver.email_status)}
            </Badge>
            <Badge variant={ver.org_status === "unverified" ? "neutral" : "success"}>
              Org/College: {formatLabel(ver.org_status)}
            </Badge>
            <Badge variant={ver.id_status === "unverified" ? "neutral" : "success"}>
              ID: {formatLabel(ver.id_status)}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Match Breakdown */}
      {match && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Compatibility Breakdown</h2>
            <Link href={`/clash-report?partner=${safeProfile.id}`}>
              <Button size="sm" variant="outline">
                <FileWarning className="h-4 w-4" />
                Run AI Clash Report
              </Button>
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 text-xs">
            {Object.entries(match.breakdown).map(([k, val]) => (
              <div key={k} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[#3f4b57] capitalize">
                    {k.replace(/([A-Z])/g, " $1")}
                  </span>
                  <span className="font-mono font-semibold text-[#226192]">{val}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${k} compatibility`}
                  aria-valuenow={val}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-2 w-full rounded-full bg-[#f4f1ea] overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-[#226192]"
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Mutual References */}
      <Card className="p-6 space-y-3">
        <h2 className="text-base font-semibold">Peer References</h2>
        {references.length === 0 ? (
          <p className="text-xs text-[#4e5a66]">No references yet.</p>
        ) : (
          <div className="space-y-3">
            {references.map((r) => (
              <div
                key={r.id}
                className="rounded-lg border border-[#dcd6ca] bg-[#f4f1ea] p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{r.author_name ?? "Member"}</span>
                  <Badge variant="primary">{r.rating}/5</Badge>
                </div>
                <p className="text-[#4e5a66]">{r.relationship_note}</p>
                <p className="text-[#16222f]">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
