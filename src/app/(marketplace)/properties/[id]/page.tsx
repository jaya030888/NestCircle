import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { PropertyRepository } from "@/modules/properties/repository";
import { Badge, Card } from "@/components/ui/primitives";
import { formatINR, formatLabel, formatShortDate } from "@/lib/utils/format";
import { PropertyDetailActions } from "@/components/properties/PropertyDetailActions";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const repo = new PropertyRepository();
  const prop = await repo.getById(id);
  if (!prop) {
    return {
      title: "Property Not Found",
      description: "The requested property listing could not be found on NestCircle.",
    };
  }
  return {
    title: prop.title,
    description: `${prop.bedrooms} BHK ${prop.property_type.replace(/_/g, " ")} for ${prop.listing_type} in ${prop.locality}, ${prop.city}.`,
    alternates: { canonical: `/properties/${prop.id}` },
  };
}

export default async function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const repo = new PropertyRepository();
  const prop = await repo.getById(id);
  if (!prop) notFound();

  return (
    <div className="max-w-5xl space-y-6">
      <Link
        href="/properties"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3f4b57] hover:text-[#16222f]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Marketplace
      </Link>

      {prop.verification_status === "flagged" && (
        <div className="flex items-start gap-3 rounded-xl border border-[#fecdca] bg-[#fef3f2] p-4 text-xs text-[#cb0e31]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">
              Safety Notice: {prop.report_count} community report(s) under review
            </p>
            <p className="mt-0.5">
              Ownership documents are currently marked missing. Never transfer booking
              money before inspecting the property and verifying ownership in person.
            </p>
          </div>
        </div>
      )}

      {prop.verification_status === "pending" && (
        <div className="flex items-start gap-3 rounded-xl border border-[#fedf89] bg-[#fffaeb] p-4 text-xs text-[#b54708]">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold">Verification Pending</p>
            <p className="mt-0.5">
              This listing is awaiting simulated owner/document verification review.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Images & Details */}
        <div className="lg:col-span-8 space-y-6">
          <Card className="overflow-hidden">
            <div className="grid gap-2 sm:grid-cols-2 bg-[#efe9dc] p-2">
              {prop.images.map((img) => (
                <div key={img.id} className="rounded-lg overflow-hidden bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.url}
                    alt={img.caption ?? `${prop.title} in ${prop.locality}`}
                    width={800}
                    height={500}
                    loading="lazy"
                    className="h-56 w-full object-cover"
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">
                {prop.listing_type === "rent" ? "For Rent" : "For Sale"}
              </Badge>
              <Badge variant="neutral">{formatLabel(prop.property_type)}</Badge>
              <Badge variant="neutral">{formatLabel(prop.furnishing)}</Badge>
              {prop.is_demo && <Badge variant="warning">Demo Listing</Badge>}
            </div>

            <h1 className="text-2xl font-semibold">{prop.title}</h1>
            <p className="flex items-center gap-1.5 text-sm text-[#4e5a66]">
              <MapPin className="h-4 w-4" />
              {prop.address}, {prop.city}
            </p>

            <p className="text-sm text-[#3f4b57] leading-relaxed">{prop.description}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
              <div className="rounded-lg border border-[#dcd6ca] bg-[#f4f1ea] p-3">
                <p className="text-[#4e5a66]">Bedrooms</p>
                <p className="font-semibold text-sm mt-0.5">{prop.bedrooms} BHK</p>
              </div>
              <div className="rounded-lg border border-[#dcd6ca] bg-[#f4f1ea] p-3">
                <p className="text-[#4e5a66]">Bathrooms</p>
                <p className="font-semibold text-sm mt-0.5">{prop.bathrooms}</p>
              </div>
              <div className="rounded-lg border border-[#dcd6ca] bg-[#f4f1ea] p-3">
                <p className="text-[#4e5a66]">Available Rooms</p>
                <p className="font-semibold text-sm mt-0.5">
                  {prop.available_rooms} of {prop.total_occupancy}
                </p>
              </div>
              <div className="rounded-lg border border-[#dcd6ca] bg-[#f4f1ea] p-3">
                <p className="text-[#4e5a66]">Available From</p>
                <p className="font-semibold text-sm mt-0.5 flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatShortDate(prop.available_from)}
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <h2 className="text-sm font-semibold">Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {prop.amenities.map((a) => (
                  <Badge key={a} variant="neutral">
                    {formatLabel(a)}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Right: Pricing & Contact */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="p-5 space-y-4">
            <div>
              <p className="text-xs text-[#4e5a66]">
                {prop.listing_type === "rent" ? "Monthly Rent" : "Sale Price"}
              </p>
              <p className="text-2xl font-bold text-[#226192]">
                {formatINR(prop.price)}
                {prop.listing_type === "rent" ? "/mo" : ""}
              </p>
              {prop.listing_type === "rent" && (
                <p className="text-xs text-[#4e5a66] mt-1">
                  Security Deposit: {formatINR(prop.security_deposit)} • Est.{" "}
                  {formatINR(Math.round(prop.price / Math.max(1, prop.total_occupancy)))}
                  /person
                </p>
              )}
            </div>

            <div className="border-t border-[#dcd6ca] pt-3 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-semibold">
                <ShieldCheck className="h-4 w-4 text-[#226192]" />
                {prop.owner_name ?? "Verified Owner"}
              </div>
              <p className="text-[#4e5a66]">
                Verification: {formatLabel(prop.verification_status)} (Demo)
              </p>
              <p className="text-[#4e5a66]">
                Ownership Docs: {formatLabel(prop.ownership_doc_status)}
              </p>
            </div>

            <PropertyDetailActions
              propertyId={prop.id}
              ownerId={prop.owner_id}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
