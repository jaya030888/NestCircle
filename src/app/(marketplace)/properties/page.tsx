"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Building2, Heart, MapPin, Search, ShieldAlert, ShieldCheck } from "lucide-react";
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
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#226192]" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Property Marketplace
            </h1>
          </div>
          <p className="text-sm text-[#5a6672] mt-1">
            Browse {total} rental and sale properties with transparent verification status.
          </p>
        </div>

        <div className="flex rounded-xl border border-[#dcd6ca] bg-white p-1">
          {(["all", "rent", "sale"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setListingType(t);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                listingType === t
                  ? "bg-[#226192] text-white"
                  : "text-[#3f4b57] hover:bg-[#f2ede3]"
              }`}
            >
              {t === "all" ? "All Listings" : t === "rent" ? "Rentals" : "For Sale"}
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-[#86919c] absolute left-3 top-3" />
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
          <Input
            type="number"
            placeholder="Max Price / Rent (₹)"
            value={maxBudget}
            onChange={(e) => {
              setMaxBudget(e.target.value);
              setPage(1);
            }}
          />
          <Select
            value={propertyType}
            onChange={(e) => {
              setPropertyType(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Types</option>
            <option value="apartment">Apartment</option>
            <option value="independent_house">Independent House</option>
            <option value="studio">Studio</option>
            <option value="pg">PG</option>
            <option value="villa">Villa</option>
          </Select>
          <div className="grid grid-cols-2 gap-2">
            <Select
              value={bedrooms}
              onChange={(e) => {
                setBedrooms(e.target.value);
                setPage(1);
              }}
            >
              <option value="">BHK</option>
              <option value="1">1+ BHK</option>
              <option value="2">2+ BHK</option>
              <option value="3">3+ BHK</option>
            </Select>
            <Select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="price_asc">Price ↑</option>
              <option value="price_desc">Price ↓</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Listings */}
      {loading ? (
        <Card className="p-6 text-sm text-[#5a6672]">Loading properties...</Card>
      ) : items.length === 0 ? (
        <Card className="p-8 text-center text-sm text-[#5a6672]">
          No properties match your filters. Try clearing your max budget or search query.
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((prop) => {
            const imgUrl =
              prop.images[0]?.url ?? "/images/properties/prop-1.svg";
            return (
              <Card key={prop.id} className="overflow-hidden flex flex-col">
                <div className="relative h-40 bg-[#efe9dc]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgUrl}
                    alt={`${prop.title} in ${prop.locality}, ${prop.city}`}
                    width={800}
                    height={500}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <Badge variant={prop.listing_type === "rent" ? "primary" : "neutral"}>
                      {prop.listing_type === "rent" ? "Rent" : "Sale"}
                    </Badge>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavourite(prop.id)}
                    aria-label="Toggle favourite"
                    className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#3f4b57] hover:text-[#cb0e31] cursor-pointer"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        favs[prop.id] ? "fill-[#cb0e31] text-[#cb0e31]" : ""
                      }`}
                    />
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-2.5">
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
                    <p className="flex items-center gap-1 text-xs text-[#4e5a66]">
                      <MapPin className="h-3.5 w-3.5 shrink-0" />
                      {prop.locality}, {prop.city}
                      {prop.verification_status === "flagged" ? (
                        <span className="ml-auto inline-flex items-center gap-1 text-[#cb0e31] font-medium">
                          <ShieldAlert className="h-3 w-3" /> Flagged
                        </span>
                      ) : prop.verification_status === "pending" ? (
                        <span className="ml-auto text-[#8f3812]">Pending</span>
                      ) : (
                        <span className="ml-auto inline-flex items-center gap-1 text-[#2c3b00] font-medium">
                          <ShieldCheck className="h-3 w-3" /> Verified
                        </span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#dcd6ca] pt-2.5">
                    <span className="text-[11px] text-[#4e5a66]">
                      {prop.available_rooms} room(s) open
                    </span>
                    <Link href={`/properties/${prop.id}`}>
                      <Button size="sm" variant="outline">
                        Details
                      </Button>
                    </Link>
                  </div>
                </div>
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
          <span className="text-xs text-[#5a6672]">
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
