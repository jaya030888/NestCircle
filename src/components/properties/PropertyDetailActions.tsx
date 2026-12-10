"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Flag, Heart, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/primitives";

export function PropertyDetailActions({
  propertyId,
  ownerId,
}: {
  propertyId: string;
  ownerId: string;
}) {
  const router = useRouter();
  const [fav, setFav] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleContactOwner() {
    const res = await fetch("/api/messaging/conversations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ otherUserId: ownerId, propertyId }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      router.push("/messages");
    }
  }

  async function handleToggleFav() {
    const res = await fetch(`/api/properties/${propertyId}/favourite`, {
      method: "POST",
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) {
      const j = await res.json();
      setFav(j.data.isFavourite);
    }
  }

  async function handleReport() {
    const res = await fetch("/api/trust/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target_type: "property",
        target_id: propertyId,
        reason: "Suspicious or inaccurate listing details",
      }),
    });
    if (res.status === 401) {
      router.push("/login");
      return;
    }
    if (res.ok) setMsg("Property reported for review.");
  }

  return (
    <div className="space-y-2.5">
      <Button className="w-full" onClick={handleContactOwner}>
        <MessageSquare className="h-4 w-4" />
        Contact Owner / Broker
      </Button>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={handleToggleFav}>
          <Heart className={`h-4 w-4 ${fav ? "fill-[#b42318] text-[#b42318]" : ""}`} />
          {fav ? "Saved" : "Save"}
        </Button>
        <Button variant="outline" size="sm" onClick={handleReport}>
          <Flag className="h-4 w-4" />
          Report
        </Button>
      </div>
      {msg && <p className="text-xs text-[#067647]">{msg}</p>}
    </div>
  );
}
