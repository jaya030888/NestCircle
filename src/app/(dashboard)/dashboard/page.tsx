import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  FileWarning,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import { requireSession } from "@/lib/auth/session";
import { ProfileRepository } from "@/modules/profiles/repository";
import { PropertyRepository } from "@/modules/properties/repository";
import { FlatmateMatchingService } from "@/modules/matching/flatmate-matching.service";
import { PropertyMatchingService } from "@/modules/matching/property-matching.service";
import { CombinedRecommendationService } from "@/modules/recommendations/combined-recommendation.service";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatINR, formatLabel } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "View your top combined flatmate and property recommendations, compatible flatmates, and rental matches.",
  robots: { index: false, follow: false },
};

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
    ? combinedEngine.generateRecommendations(
        userBundle,
        propPrefs,
        candidates,
        properties,
        { limit: 2 }
      )
    : [];

  const profile = userBundle?.profile ?? session.profile;
  const topRec = combinedRecs[0] ?? null;

  return (
    <div className="space-y-8 nc-enter">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Hi, {profile?.full_name.split(" ")[0] ?? "Friend"}
          </h1>
          <p className="text-sm text-[#4e5a66] mt-0.5">
            {profile?.preferred_city} | Budget {formatINR(profile?.budget_min ?? 0)} to{" "}
            {formatINR(profile?.budget_max ?? 0)} |{" "}
            {formatLabel(profile?.role ?? "flat_seeker")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/ai-assistant">
            <Button variant="outline" size="sm">
              <MessageSquareText className="h-4 w-4" aria-hidden="true" />
              Hinglish AI
            </Button>
          </Link>
          <Link href="/onboarding">
            <Button size="sm">Update Preferences</Button>
          </Link>
        </div>
      </div>

      {/* Bento Hero Grid */}
      <div className="grid gap-6 lg:grid-cols-12 items-stretch">
        {/* Featured Deep Editorial Blue Combined Match Card */}
        <div className="lg:col-span-7 rounded-2xl bg-[#226192] p-6 text-white shadow-sm flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
              Top Combined Match
            </span>
            <Link
              href="/recommendations"
              className="group text-xs font-medium text-white/90 hover:text-white inline-flex items-center gap-1"
            >
              View all{" "}
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          {topRec ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold leading-snug">
                    {topRec.partners.map((p) => p.candidate.profile.full_name).join(" + ")}
                  </h2>
                  <p className="text-sm text-white/85">{topRec.property.property.title}</p>
                </div>
                <span className="rounded-md bg-[#bad62c] px-2.5 py-1 font-mono text-xs font-bold text-[#16222f] shrink-0">
                  {topRec.combinedScore}% Fit
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 border-y border-white/15 py-4">
                <div>
                  <p className="text-xs text-white/70">Your Share</p>
                  <p className="font-mono text-lg font-bold text-white mt-0.5">
                    {formatINR(topRec.userShare)}
                    <span className="text-xs font-normal text-white/70">/mo</span>
                  </p>
                </div>
                <div>
                  <p className="text-xs text-white/70">Flatmate Fit</p>
                  <p className="font-mono text-lg font-bold mt-0.5">{topRec.flatmateScore}%</p>
                </div>
                <div>
                  <p className="text-xs text-white/70">Property Fit</p>
                  <p className="font-mono text-lg font-bold mt-0.5">{topRec.propertyScore}%</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <p className="text-xs text-white/80">
                  Total rent {formatINR(topRec.totalRent)}/mo · Combined budget{" "}
                  {formatINR(topRec.combinedMaxBudget)}
                </p>
                <Link href={`/properties/${topRec.property.property.id}`} className="shrink-0">
                  <Button size="sm" variant="coral">
                    Inspect Place
                  </Button>
                </Link>
              </div>
            </>
          ) : (
            <p className="text-sm text-white/85">
              Complete your preferences in NestCircle AI or Onboarding to unlock combined
              People + Place matches.
            </p>
          )}
        </div>

        {/* Right Stacked Cards */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          {/* Clean AI Assistant Card */}
          <Card className="p-6 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4e5a66]">
                <span className="h-2 w-2 rounded-full bg-[#ef8557]" aria-hidden="true" />
                NestCircle AI
              </span>
              <span className="text-xs text-[#4e5a66]">English · Hindi · Hinglish</span>
            </div>
            <p className="text-sm text-[#16222f] leading-relaxed">
              Update your budget, locality, and lifestyle constraints in one natural
              sentence.
            </p>
            <div>
              <Link href="/ai-assistant">
                <Button size="sm" variant="outline">
                  Open AI Assistant
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </Card>

          {/* Clean Divider List: Clash Report & Trust */}
          <Card className="divide-y divide-[#dcd6ca]">
            <Link
              href="/clash-report"
              className="flex items-center justify-between p-4 hover:bg-[#f4f1ea]/60 transition-colors rounded-t-2xl"
            >
              <div className="flex items-center gap-3">
                <FileWarning className="h-4 w-4 text-[#cb0e31] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Clash Report</p>
                  <p className="text-xs text-[#4e5a66]">Spot conflicts and edit house rules</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#4e5a66]" aria-hidden="true" />
            </Link>
            <Link
              href="/trust"
              className="flex items-center justify-between p-4 hover:bg-[#f4f1ea]/60 transition-colors rounded-b-2xl"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 text-[#226192] shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">Trust Center</p>
                  <p className="text-xs text-[#4e5a66]">Verification badges and monthly check-ins</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-[#4e5a66]" aria-hidden="true" />
            </Link>
          </Card>
        </div>
      </div>

      {/* Bottom Two-Column Summary: Flatmates & Properties */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Compatible Flatmates</h2>
            <Link
              href="/flatmates"
              className="text-xs font-medium text-[#226192] hover:underline"
            >
              Browse all
            </Link>
          </div>
          <div className="space-y-3">
            {flatmateMatches.map((m) => (
              <div
                key={m.candidate.profile.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#dcd6ca] bg-[#f4f1ea]/70 p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {m.candidate.profile.full_name}
                  </p>
                  <p className="text-xs text-[#4e5a66] truncate">
                    {m.candidate.profile.occupation} |{" "}
                    {formatINR(m.candidate.profile.budget_min)} to{" "}
                    {formatINR(m.candidate.profile.budget_max)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="success" className="font-mono">
                    {m.score}%
                  </Badge>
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

        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Recommended Rentals</h2>
            <Link
              href="/properties"
              className="text-xs font-medium text-[#226192] hover:underline"
            >
              Marketplace
            </Link>
          </div>
          <div className="space-y-3">
            {propertyMatches.map((pm) => (
              <div
                key={pm.property.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#dcd6ca] bg-[#f4f1ea]/70 p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{pm.property.title}</p>
                  <p className="text-xs text-[#4e5a66] truncate">
                    {pm.property.locality}, {pm.property.city} |{" "}
                    {formatINR(pm.property.price)}/mo
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge variant="primary" className="font-mono">
                    {pm.score}% Fit
                  </Badge>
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
    </div>
  );
}
