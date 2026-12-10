import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { requireSession } from "@/lib/auth/session";
import { ProfileRepository } from "@/modules/profiles/repository";
import { PropertyRepository } from "@/modules/properties/repository";
import { CombinedRecommendationService } from "@/modules/recommendations/combined-recommendation.service";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatINR } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Combined Recommendations",
  description:
    "Explore combined People and Place recommendations with individual rent shares and compatibility breakdowns.",
  robots: { index: false, follow: false },
};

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
    <div className="max-w-4xl space-y-8 nc-enter">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Combined Recommendations
          </h1>
          <p className="text-sm text-[#4e5a66] mt-1">
            Compatible flatmates paired with rentals that fit your combined budget.
          </p>
        </div>
        <Link href="/ai-assistant" className="shrink-0">
          <Button variant="outline" size="sm">
            Refine Preferences
          </Button>
        </Link>
      </div>

      {recommendations.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="text-sm font-medium">
            No combined matches found for your current budget or city.
          </p>
          <p className="text-xs text-[#4e5a66]">
            Try widening your preferred localities or budget in Settings.
          </p>
          <Link href="/settings">
            <Button size="sm">Adjust Preferences</Button>
          </Link>
        </Card>
      ) : (
        <Card className="divide-y divide-[#dcd6ca]">
          {recommendations.map((rec) => {
            const partner = rec.partners[0];
            const partnerFirst = partner.candidate.profile.full_name.split(" ")[0];
            const partnerShare = rec.partnerShares[0]?.share ?? 0;

            return (
              <div
                key={rec.id}
                className="p-6 space-y-4 hover:bg-[#f4f1ea]/45 transition-colors duration-150"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <Badge variant="primary" className="font-mono">
                        {rec.combinedScore}% Fit
                      </Badge>
                      <span className="text-xs text-[#4e5a66]">
                        Flatmate {rec.flatmateScore}% · Property {rec.propertyScore}%
                      </span>
                    </div>
                    <h2 className="text-base font-semibold pt-1">
                      {partner.candidate.profile.full_name} + {rec.property.property.title}
                    </h2>
                    <p className="text-xs text-[#4e5a66]">
                      {rec.property.property.locality}, {rec.property.property.city} ·{" "}
                      {rec.property.property.bedrooms} BHK · Combined budget{" "}
                      {formatINR(rec.combinedMaxBudget)}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0">
                    <p className="font-mono text-lg font-bold text-[#226192]">
                      {formatINR(rec.userShare)}
                      <span className="text-xs font-normal text-[#4e5a66]">/mo</span>
                    </p>
                    <p className="text-xs text-[#4e5a66]">
                      {partnerFirst}: {formatINR(partnerShare)}/mo · Total{" "}
                      {formatINR(rec.totalRent)}
                    </p>
                  </div>
                </div>

                {rec.conflicts.length > 0 && (
                  <p className="flex items-center gap-1.5 text-xs text-[#8f1d32]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>Discuss: {rec.conflicts[0]}</span>
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-4 text-xs font-medium text-[#226192]">
                    <Link
                      href={`/flatmates/${partner.candidate.profile.id}`}
                      className="hover:underline"
                    >
                      View {partnerFirst}
                    </Link>
                    <Link
                      href={`/properties/${rec.property.property.id}`}
                      className="hover:underline"
                    >
                      View Property
                    </Link>
                  </div>
                  <Link href={`/clash-report?partner=${partner.candidate.profile.id}`}>
                    <Button size="sm" variant="outline">
                      Clash Report
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}
