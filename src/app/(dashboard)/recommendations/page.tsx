import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Combined Recommendations",
  description:
    "Explore combined People and Place recommendations with individual rent shares and compatibility breakdowns.",
  robots: { index: false, follow: false },
};
import { AlertTriangle } from "lucide-react";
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
          <div>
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
              <Card key={rec.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="primary" className="font-mono">
                        {rec.combinedScore}% Combined
                      </Badge>
                      <span className="text-xs text-[#4e5a66]">
                        Combined budget {formatINR(rec.combinedMaxBudget)}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold">
                      {partner.candidate.profile.full_name} + {rec.property.property.title}
                    </h2>
                    <p className="text-xs text-[#4e5a66]">
                      {rec.property.property.locality}, {rec.property.property.city} ·{" "}
                      {rec.property.property.bedrooms} BHK ·{" "}
                      {rec.property.property.furnishing.replace(/_/g, " ")}
                    </p>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <p className="font-mono text-lg font-bold text-[#226192]">
                      {formatINR(rec.userShare)}/mo
                    </p>
                    <p className="text-[11px] text-[#4e5a66]">
                      Partner: {formatINR(rec.partnerShares[0]?.share ?? 0)}/mo
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2 border-t border-[#dcd6ca] pt-3 text-xs text-[#4e5a66]">
                  <div>
                    <span className="font-semibold text-[#16222f]">
                      Flatmate ({rec.flatmateScore}%):{" "}
                    </span>
                    {rec.compatibilityExplanation}
                  </div>
                  <div>
                    <span className="font-semibold text-[#16222f]">
                      Property ({rec.propertyScore}%):{" "}
                    </span>
                    {rec.propertyExplanation}
                  </div>
                </div>

                {rec.conflicts.length > 0 && (
                  <p className="flex items-start gap-1.5 text-xs text-[#8f1d32]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>Discuss: {rec.conflicts.join(" · ")}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 border-t border-[#dcd6ca] pt-3">
                  <Link href={`/flatmates/${partner.candidate.profile.id}`}>
                    <Button size="sm" variant="outline">
                      View {partner.candidate.profile.full_name.split(" ")[0]}
                    </Button>
                  </Link>
                  <Link href={`/properties/${rec.property.property.id}`}>
                    <Button size="sm" variant="outline">
                      View Property
                    </Button>
                  </Link>
                  <Link href={`/clash-report?partner=${partner.candidate.profile.id}`}>
                    <Button size="sm">Clash Report</Button>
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
