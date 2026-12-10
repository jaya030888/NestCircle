"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Heart, MapPin, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { formatINR, formatLabel } from "@/lib/utils/format";
import type { Property } from "@/types/domain";

export default function PropertyMarketplacePage() {
  const [items, setItems] = useState<Property[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [listingType, setListingType] = useState<"all" | "rent" | "sale">("all");
  const [q, setQ] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [propertyType, setPropertyType] = useState("all");
  const [bedrooms, setBedrooms] = useState("");
  const [sort, setSort] = useState("newest");
  const [favs, setFavs] = useState<Record<string, boolean>>({});

  const buildParams = useCallback(() => {
    const params = new URLSearchParams();
    params.set("listing_type", listingType);
    params.set("page", String(page));
    params.set("limit", "9");
    params.set("sort", sort);
    if (q.trim()) params.set("q", q.trim());
    if (maxBudget) params.set("budget_max", maxBudget);
    if (propertyType !== "all") params.set("property_type", propertyType);
    if (bedrooms) params.set("bedrooms", bedrooms);
    return params.toString();
  }, [listingType, page, sort, q, maxBudget, propertyType, bedrooms]);

  useEffect(() => {
    let active = true;
    fetch(`/api/properties?${buildParams()}`)
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        setItems(json.data?.items ?? []);
        setTotal(json.data?.total ?? 0);
        setTotalPages(json.data?.totalPages ?? 1);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [buildParams]);

  async function toggleFavourite(propertyId: string) {
    const res = await fetch(`/api/properties/${propertyId}/favourite`, {
      method: "POST",
    });
    if (res.ok) {
      const j = await res.json();
      setFavs((prev) => ({ ...prev, [propertyId]: j.data.isFavourite }));
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Property Marketplace
          </h1>
          <p className="text-sm text-[#4e5a66] mt-1">
            {total} rental and sale properties with transparent verification status.
          </p>
        </div>

        <div className="flex rounded-lg border border-[#dcd6ca] bg-white p-1 shrink-0">
          {(["all", "rent", "sale"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setListingType(t);
                setPage(1);
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                listingType === t
                  ? "bg-[#226192] text-white"
                  : "text-[#3f4b57] hover:bg-[#f4f1ea]"
              }`}
            >
              {t === "all" ? "All" : t === "rent" ? "Rentals" : "For Sale"}
            </button>
          ))}
        </div>
      </div>

      {/* Clean Unboxed Filter Row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="relative lg:col-span-4">
          <Search className="h-4 w-4 text-[#7b8691] absolute left-3 top-3" />
          <Input
            className="pl-9"
            placeholder="Search locality, city, or title..."
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="lg:col-span-2">
          <Input
            type="number"
            placeholder="Max Price (₹)"
            value={maxBudget}
            onChange={(e) => {
              setMaxBudget(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="lg:col-span-2">
          <Select
            value={propertyType}
            onChange={(e) => {
              setPropertyType(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Types</option>
            <option value="apartment">Apartment</option>
            <option value="independent_house">House</option>
            <option value="studio">Studio</option>
            <option value="pg">PG</option>
            <option value="villa">Villa</option>
          </Select>
        </div>
        <div className="lg:col-span-2">
          <Select
            value={bedrooms}
            onChange={(e) => {
              setBedrooms(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Any BHK</option>
            <option value="1">1+ BHK</option>
            <option value="2">2+ BHK</option>
            <option value="3">3+ BHK</option>
          </Select>
        </div>
        <div className="lg:col-span-2">
          <Select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </Select>
        </div>
      </div>

      {/* Listings */}
      {loading ? (
        <Card className="p-6 text-sm text-[#4e5a66]">Loading properties...</Card>
      ) : items.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#4e5a66]">
          No properties match your filters. Try clearing your max budget or search query.
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((prop) => {
            const imgUrl =
              prop.images[0]?.url ?? "/images/properties/prop-1.svg";
            return (
              <Card
                key={prop.id}
                className="group overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(22,34,47,0.08)]"
              >
                <div className="relative h-40 bg-[#efe9dc] overflow-hidden">
                  <Link href={`/properties/${prop.id}`} className="block h-full w-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imgUrl}
                      alt={`${prop.title} in ${prop.locality}, ${prop.city}`}
                      width={800}
                      height={500}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="absolute top-2.5 left-2.5">
                    <Badge variant={prop.listing_type === "rent" ? "primary" : "neutral"}>
                      {prop.listing_type === "rent" ? "Rent" : "Sale"}
                    </Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavourite(prop.id)}
                    aria-label="Toggle favourite"
                    className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#3f4b57] hover:text-[#cb0e31] active:scale-90 transition-all duration-150 cursor-pointer"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        favs[prop.id] ? "fill-[#cb0e31] text-[#cb0e31]" : ""
                      }`}
                    />
                  </button>
                </div>

                <Link
                  href={`/properties/${prop.id}`}
                  className="p-4 flex-1 flex flex-col justify-between space-y-2 hover:bg-[#f4f1ea]/40 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-base font-bold text-[#226192]">
                        {formatINR(prop.price)}
                        {prop.listing_type === "rent" ? "/mo" : ""}
                      </span>
                      <span className="text-xs text-[#4e5a66]">
                        {prop.bedrooms} BHK · {formatLabel(prop.furnishing)}
                      </span>
                    </div>
                    <h2 className="text-sm font-semibold line-clamp-1">{prop.title}</h2>
                  </div>

                  <p className="flex items-center gap-1 text-xs text-[#4e5a66] pt-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{prop.locality}, {prop.city}</span>
                    {prop.verification_status === "flagged" ? (
                      <span className="ml-auto inline-flex items-center gap-1 text-[#cb0e31] font-medium shrink-0">
                        <ShieldAlert className="h-3 w-3" /> Flagged
                      </span>
                    ) : prop.verification_status === "pending" ? (
                      <span className="ml-auto text-[#8f3812] shrink-0">Pending</span>
                    ) : (
                      <span className="ml-auto inline-flex items-center gap-1 text-[#2c3b00] font-medium shrink-0">
                        <ShieldCheck className="h-3 w-3" /> Verified
                      </span>
                    )}
                  </p>
                </Link>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-[#4e5a66]">
            Page {page} of {totalPages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
