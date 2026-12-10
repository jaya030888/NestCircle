"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Home, PlusCircle, Trash2 } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatINR, formatLabel } from "@/lib/utils/format";
import type { Property } from "@/types/domain";

export default function OwnerDashboardPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/profile").then((r) => r.json()),
      fetch("/api/properties?limit=50").then((r) => r.json()),
    ])
      .then(([profRes, propRes]) => {
        const uid = profRes.data?.profile?.id ?? null;
        setUserId(uid);
        const all = (propRes.data?.items ?? []) as Property[];
        setProperties(uid ? all.filter((p) => p.owner_id === uid) : []);
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id: string) {
    const res = await fetch(`/api/properties/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProperties((prev) => prev.filter((p) => p.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Home className="h-5 w-5 text-[#226192]" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Owner &amp; Broker Portal
            </h1>
          </div>
          <p className="text-sm text-[#4e5a66] mt-1">
            Manage your rental and sale listings, occupancy, and verification status.
          </p>
        </div>

        <Link href="/owner/add-property">
          <Button size="sm">
            <PlusCircle className="h-4 w-4" />
            Add Property
          </Button>
        </Link>
      </div>

      {loading ? (
        <Card className="p-6 text-sm text-[#4e5a66]">Loading your listings...</Card>
      ) : properties.length === 0 ? (
        <Card className="p-8 text-center space-y-3">
          <p className="text-sm font-medium">
            You have no property listings yet{userId ? "" : " (sign in as an Owner/Broker)"}.
          </p>
          <p className="text-xs text-[#4e5a66]">
            If you are a flat seeker who also owns a property, enable the Property Owner
            secondary role in Settings.
          </p>
          <div className="flex justify-center gap-2">
            <Link href="/owner/add-property">
              <Button size="sm">Create Your First Listing</Button>
            </Link>
            <Link href="/settings">
              <Button size="sm" variant="outline">
                Role Settings
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {properties.map((p) => (
            <Card
              key={p.id}
              className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary">{p.listing_type.toUpperCase()}</Badge>
                  <Badge
                    variant={
                      p.verification_status === "flagged"
                        ? "danger"
                        : p.verification_status === "pending"
                        ? "warning"
                        : "success"
                    }
                  >
                    {formatLabel(p.verification_status)}
                  </Badge>
                </div>
                <h2 className="text-base font-semibold">{p.title}</h2>
                <p className="text-xs text-[#4e5a66]">
                  {p.locality}, {p.city} • {formatINR(p.price)}
                  {p.listing_type === "rent" ? "/mo" : ""} • {p.bedrooms} BHK •{" "}
                  {p.available_rooms} room(s) available
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <Link href={`/properties/${p.id}`}>
                  <Button size="sm" variant="outline">
                    View
                  </Button>
                </Link>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(p.id)}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
