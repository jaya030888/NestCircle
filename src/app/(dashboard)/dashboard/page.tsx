import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "View your top combined flatmate and property recommendations, compatible flatmates, and rental matches.",
  robots: { index: false, follow: false },
};
import {
  ArrowRight,
  Bot,
  Building2,
  FileWarning,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { requireSession } from "@/lib/auth/session";
import { ProfileRepository } from "@/modules/profiles/repository";
import { PropertyRepository } from "@/modules/properties/repository";
import { FlatmateMatchingService } from "@/modules/matching/flatmate-matching.service";
import { PropertyMatchingService } from "@/modules/matching/property-matching.service";
import { CombinedRecommendationService } from "@/modules/recommendations/combined-recommendation.service";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatINR, formatLabel } from "@/lib/utils/format";

export default async function DashboardPage() {
  const session = await requireSession();
  const profileRepo = new ProfileRepository();
  const propertyRepo = new PropertyRepository();

  const userBundle = await profileRepo.getBundleByUserId(session.userId);
  const propPrefs = await profileRepo.getPropertyPreferences(session.userId);
  const candidates = await profileRepo.listFlatmateBundles(session.userId);
  const { items: properties } = await propertyRepo.list({
    listing_type: "rent",
    page: 1,
    limit: 50,
  });

  const flatmateEngine = new FlatmateMatchingService();
  const propertyEngine = new PropertyMatchingService();
  const combinedEngine = new CombinedRecommendationService(
    flatmateEngine,
    propertyEngine
  );

  const flatmateMatches = userBundle
    ? flatmateEngine.rankMatches(userBundle, candidates).slice(0, 3)
    : [];
  const propertyMatches = userBundle
    ? propertyEngine
        .rankProperties(userBundle.profile, propPrefs, properties, {
          listingType: "rent",
        })
        .slice(0, 3)
    : [];
  const combinedRecs = userBundle
    ? combinedEngine
        .generateRecommendations(userBundle, propPrefs, candidates, properties, {
          limit: 2,
        })
    : [];

  const profile = userBundle?.profile ?? session.profile;

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              Welcome back, {profile?.full_name.split(" ")[0] ?? "Friend"}
            </h1>
            {session.isDemoMode && <Badge variant="warning">Demo Mode</Badge>}
          </div>
          <p className="text-sm text-[#5a6672] mt-1">
            {profile?.preferred_city} • Budget {formatINR(profile?.budget_min ?? 0)}–
            {formatINR(profile?.budget_max ?? 0)} •{" "}
            {formatLabel(profile?.role ?? "flat_seeker")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/ai-assistant">
            <Button variant="outline" size="sm">
              <Bot className="h-4 w-4" />
              Hinglish AI Assistant
            </Button>
          </Link>
          <Link href="/onboarding">
            <Button size="sm">Update Preferences</Button>
          </Link>
        </div>
      </div>

      {/* Prominent Combined Recommendations (People + Place) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#245c4b]" />
            <h2 className="text-lg font-semibold">
              Top Combined Recommendations (People + Place)
            </h2>
          </div>
          <Link
            href="/recommendations"
            className="text-xs font-medium text-[#245c4b] hover:underline flex items-center gap-1"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {combinedRecs.length === 0 ? (
          <Card className="p-6 text-sm text-[#5a6672]">
            Complete your preferences in{" "}
            <Link href="/ai-assistant" className="text-[#245c4b] underline">
              NestCircle AI
            </Link>{" "}
            or{" "}
            <Link href="/onboarding" className="text-[#245c4b] underline">
              Profile Onboarding
            </Link>{" "}
            to unlock combined flatmate + property recommendations.
          </Card>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {combinedRecs.map((rec) => (
              <Card key={rec.id} className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge variant="primary">
                      {rec.combinedScore}% Combined Match
                    </Badge>
                    <h3 className="mt-2 text-base font-semibold">
                      {rec.partners.map((p) => p.candidate.profile.full_name).join(" + ")}
                    </h3>
                    <p className="text-xs text-[#5a6672]">
                      with {rec.property.property.title}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-semibold text-[#245c4b]">
                      {formatINR(rec.userShare)}/mo
                    </p>
                    <p className="text-[11px] text-[#5a6672]">
                      your share of {formatINR(rec.totalRent)}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg bg-[#faf8f4] border border-[#e3ddd1] p-3 text-xs space-y-1.5">
                  <p className="text-[#16222f]">{rec.compatibilityExplanation}</p>
                  <p className="text-[#4c5864]">{rec.propertyExplanation}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex gap-2 text-xs text-[#5a6672]">
                    <span>Flatmate: {rec.flatmateScore}%</span>
                    <span>•</span>
                    <span>Property: {rec.propertyScore}%</span>
                    <span>•</span>
                    <span>Budget Fit: {rec.budgetFitScore}%</span>
                  </div>
                  <Link href={`/properties/${rec.property.property.id}`}>
                    <Button size="sm" variant="outline">
                      Inspect Property
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Two-Column Summary: Flatmates & Properties */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Flatmates */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#245c4b]" />
              <h2 className="text-base font-semibold">Compatible Flatmates</h2>
            </div>
            <Link
              href="/flatmates"
              className="text-xs font-medium text-[#245c4b] hover:underline"
            >
              Browse all
            </Link>
          </div>
          <div className="space-y-3">
            {flatmateMatches.map((m) => (
              <div
                key={m.candidate.profile.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#e3ddd1] bg-[#faf8f4] p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">
                    {m.candidate.profile.full_name}
                  </p>
                  <p className="text-xs text-[#5a6672] truncate">
                    {m.candidate.profile.occupation} •{" "}
                    {formatINR(m.candidate.profile.budget_min)}–
                    {formatINR(m.candidate.profile.budget_max)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="success">{m.score}%</Badge>
                  <Link href={`/flatmates/${m.candidate.profile.id}`}>
                    <Button size="sm" variant="outline">
                      View
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Properties */}
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#245c4b]" />
              <h2 className="text-base font-semibold">Recommended Rentals</h2>
            </div>
            <Link
              href="/properties"
              className="text-xs font-medium text-[#245c4b] hover:underline"
            >
              Marketplace
            </Link>
          </div>
          <div className="space-y-3">
            {propertyMatches.map((pm) => (
              <div
                key={pm.property.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#e3ddd1] bg-[#faf8f4] p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{pm.property.title}</p>
                  <p className="text-xs text-[#5a6672] truncate">
                    {pm.property.locality}, {pm.property.city} •{" "}
                    {formatINR(pm.property.price)}/mo
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="primary">{pm.score}% Fit</Badge>
                  <Link href={`/properties/${pm.property.id}`}>
                    <Button size="sm" variant="outline">
                      Open
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Trust & Clash Report Quick Links */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e6f0ec] text-[#245c4b]">
              <FileWarning className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">AI Clash Report</p>
              <p className="text-xs text-[#5a6672]">
                Spot lifestyle differences &amp; generate house rules
              </p>
            </div>
          </div>
          <Link href="/clash-report">
            <Button size="sm" variant="outline">
              Open
            </Button>
          </Link>
        </Card>

        <Card className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e6f0ec] text-[#245c4b]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Trust &amp; Verification</p>
              <p className="text-xs text-[#5a6672]">
                Simulated verification badges, check-ins &amp; safety
              </p>
            </div>
          </div>
          <Link href="/trust">
            <Button size="sm" variant="outline">
              Open
            </Button>
          </Link>
        </Card>
      </div>
    </div>
  );
}
