"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Button, Card, Input, Select, Textarea } from "@/components/ui/primitives";

const DEMO_IMAGES = [
  { label: "Sunlit Living Room", url: "/images/properties/prop-1.svg" },
  { label: "Modern Gated Apartment", url: "/images/properties/prop-2.svg" },
  { label: "Furnished Bedroom", url: "/images/properties/prop-3.svg" },
  { label: "Independent House", url: "/images/properties/prop-4.svg" },
  { label: "WFH Study Desk", url: "/images/properties/prop-5.svg" },
  { label: "Balcony & Terrace", url: "/images/properties/prop-6.svg" },
];

export default function AddPropertyPage() {
  const router = useRouter();
  const [listingType, setListingType] = useState<"rent" | "sale">("rent");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [locality, setLocality] = useState("Koramangala");
  const [address, setAddress] = useState("");
  const [price, setPrice] = useState(14000);
  const [deposit, setDeposit] = useState(40000);
  const [bedrooms, setBedrooms] = useState(2);
  const [bathrooms, setBathrooms] = useState(2);
  const [furnishing, setFurnishing] = useState<"furnished" | "semi_furnished" | "unfurnished">("semi_furnished");
  const [propertyType, setPropertyType] = useState<"apartment" | "independent_house" | "pg" | "studio" | "villa">("apartment");
  const [availableRooms, setAvailableRooms] = useState(2);
  const [totalOccupancy, setTotalOccupancy] = useState(2);
  const [availableFrom, setAvailableFrom] = useState("2027-01-01");
  const [amenitiesText, setAmenitiesText] = useState("wifi, power_backup, washing_machine");
  const [contactPhone, setContactPhone] = useState("+91 98000 11001");
  const [contactEmail, setContactEmail] = useState("owner@demo.nestcircle.in");
  const [selectedImage, setSelectedImage] = useState(DEMO_IMAGES[0].url);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listing_type: listingType,
          title,
          description,
          city,
          locality,
          address,
          price: Number(price),
          security_deposit: listingType === "rent" ? Number(deposit) : 0,
          bedrooms: Number(bedrooms),
          bathrooms: Number(bathrooms),
          furnishing,
          property_type: propertyType,
          available_rooms: Number(availableRooms),
          total_occupancy: Number(totalOccupancy),
          current_occupants: 0,
          available_from: availableFrom,
          amenities: amenitiesText
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          contact_phone: contactPhone,
          contact_email: contactEmail,
          image_urls: [selectedImage],
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to create property");
        return;
      }
      router.push("/owner");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Add Property Listing</h1>
        <p className="text-sm text-[#5a6672] mt-1">
          Publish a rental or sale property to the NestCircle marketplace.
        </p>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Listing Type</label>
              <Select
                value={listingType}
                onChange={(e) => setListingType(e.target.value as "rent" | "sale")}
              >
                <option value="rent">For Rent</option>
                <option value="sale">For Sale</option>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Property Type</label>
              <Select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value as typeof propertyType)}
              >
                <option value="apartment">Apartment</option>
                <option value="independent_house">Independent House</option>
                <option value="studio">Studio</option>
                <option value="pg">PG</option>
                <option value="villa">Villa</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#3f4b57]">Title</label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Peaceful 2BHK Apartment in Koramangala 4th Block"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#3f4b57]">Description</label>
            <Textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe sunlight, nearby metro/college, water, and house rules..."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">City</label>
              <Input required value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Locality</label>
              <Input required value={locality} onChange={(e) => setLocality(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Full Address</label>
              <Input required value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">
                {listingType === "rent" ? "Monthly Rent (₹)" : "Sale Price (₹)"}
              </label>
              <Input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
              />
            </div>
            {listingType === "rent" && (
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#3f4b57]">Deposit (₹)</label>
                <Input
                  type="number"
                  value={deposit}
                  onChange={(e) => setDeposit(Number(e.target.value))}
                />
              </div>
            )}
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Bedrooms</label>
              <Input
                type="number"
                min={1}
                value={bedrooms}
                onChange={(e) => setBedrooms(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Bathrooms</label>
              <Input
                type="number"
                min={1}
                value={bathrooms}
                onChange={(e) => setBathrooms(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Furnishing</label>
              <Select
                value={furnishing}
                onChange={(e) => setFurnishing(e.target.value as typeof furnishing)}
              >
                <option value="furnished">Furnished</option>
                <option value="semi_furnished">Semi-Furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Available Rooms</label>
              <Input
                type="number"
                min={1}
                value={availableRooms}
                onChange={(e) => setAvailableRooms(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Total Occupancy</label>
              <Input
                type="number"
                min={1}
                value={totalOccupancy}
                onChange={(e) => setTotalOccupancy(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Available From</label>
              <Input
                type="date"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Demo Property Asset</label>
              <Select
                value={selectedImage}
                onChange={(e) => setSelectedImage(e.target.value)}
              >
                {DEMO_IMAGES.map((img) => (
                  <option key={img.url} value={img.url}>
                    {img.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#3f4b57]">
              Amenities (comma-separated)
            </label>
            <Input
              value={amenitiesText}
              onChange={(e) => setAmenitiesText(e.target.value)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Contact Phone</label>
              <Input
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[#3f4b57]">Contact Email</label>
              <Input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-[#fecdca] bg-[#fef3f2] p-3 text-xs text-[#b42318]">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Publishing..." : "Publish Property"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
