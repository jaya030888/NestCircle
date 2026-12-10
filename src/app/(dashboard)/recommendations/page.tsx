import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Combined Recommendations",
  description:
    "Explore combined People and Place recommendations with individual rent shares and compatibility breakdowns.",
  robots: { index: false, follow: false },
};
import { Sparkles, Users, Building2, AlertTriangle } from "lucide-react";
import { requireSession } from "@/lib/auth/session";
import { ProfileRepository } from "@/modules/profiles/repository";
import { PropertyRepository } from "@/modules/properties/repository";
import { CombinedRecommendationService } from "@/modules/recommendations/combined-recommendation.service";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatINR } from "@/lib/utils/format";

export default async function CombinedRecommendationsPage() {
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

  const engine = new CombinedRecommendationService();
  const recommendations = userBundle
    ? engine.generateRecommendations(userBundle, propPrefs, candidates, properties, {
        limit: 12,
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#245c4b]" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Combined Recommendations
            </h1>
          </div>
          <p className="text-sm text-[#5a6672] mt-1">
            Person A + Person B + Property X ranked by lifestyle fit, property suitability,
            and combined budget affordability.
          </p>
        </div>
        <Link href="/ai-assistant">
          <Button variant="outline" size="sm">
            Refine via AI Assistant
          </Button>
        </Link>
      </div>

      {recommendations.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="text-sm font-medium">
            No combined matches found for your current budget or city.
          </p>
          <p className="text-xs text-[#5a6672]">
            Try widening your preferred localities or budget in Settings.
          </p>
          <Link href="/settings">
            <Button size="sm">Adjust Preferences</Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {recommendations.map((rec) => {
            const partner = rec.partners[0];
            return (
              <Card key={rec.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="primary">
                        {rec.combinedScore}% Overall Combination
                      </Badge>
                      <Badge variant="success">
                        Combined Budget {formatINR(rec.combinedMaxBudget)}
                      </Badge>
                    </div>
                    <h2 className="text-lg font-semibold pt-1">
                      Team up with {partner.candidate.profile.full_name} →{" "}
                      {rec.property.property.title}
                    </h2>
                    <p className="text-xs text-[#5a6672]">
                      {rec.property.property.locality}, {rec.property.property.city} •{" "}
                      {rec.property.property.bedrooms} BHK •{" "}
                      {rec.property.property.furnishing.replace(/_/g, " ")}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#e6f0ec] px-4 py-3 text-right shrink-0">
                    <p className="text-xs text-[#1b473a] font-medium">Your Est. Share</p>
                    <p className="text-xl font-bold text-[#245c4b]">
                      {formatINR(rec.userShare)}/mo
                    </p>
                    <p className="text-[11px] text-[#3f4b57]">
                      Partner: {formatINR(rec.partnerShares[0]?.share ?? 0)}/mo
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-lg border border-[#e3ddd1] bg-[#faf8f4] p-3.5 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16222f]">
                      <Users className="h-3.5 w-3.5 text-[#245c4b]" />
                      Flatmate Compatibility ({rec.flatmateScore}%)
                    </div>
                    <p className="text-xs text-[#4c5864]">{rec.compatibilityExplanation}</p>
                  </div>

                  <div className="rounded-lg border border-[#e3ddd1] bg-[#faf8f4] p-3.5 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#16222f]">
                      <Building2 className="h-3.5 w-3.5 text-[#245c4b]" />
                      Property &amp; Affordability ({rec.propertyScore}%)
                    </div>
                    <p className="text-xs text-[#4c5864]">{rec.propertyExplanation}</p>
                  </div>
                </div>

                {rec.conflicts.length > 0 && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#fedf89] bg-[#fffaeb] p-3 text-xs text-[#b54708]">
                    <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">Things to discuss: </span>
                      {rec.conflicts.join(" • ")}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <Link href={`/flatmates/${partner.candidate.profile.id}`}>
                    <Button size="sm" variant="outline">
                      View {partner.candidate.profile.full_name.split(" ")[0]}&apos;s Profile
                    </Button>
                  </Link>
                  <Link href={`/properties/${rec.property.property.id}`}>
                    <Button size="sm" variant="outline">
                      View Property Details
                    </Button>
                  </Link>
                  <Link href={`/clash-report?partner=${partner.candidate.profile.id}`}>
                    <Button size="sm">Generate Clash Report</Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
