"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldAlert, UserPlus, Users } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { formatINR } from "@/lib/utils/format";
import type { FlatmateMatchResult } from "@/types/domain";

export default function FlatmatesDiscoveryPage() {
  const [matches, setMatches] = useState<FlatmateMatchResult[]>([]);
  const [includeRejected, setIncludeRejected] = useState(true);
  const [loading, setLoading] = useState(true);
  const [sentIds, setSentIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    fetch(`/api/matching/flatmates?includeRejected=${includeRejected}`)
      .then((r) => r.json())
      .then((j) => {
        if (active) setMatches(j.data ?? []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [includeRejected]);

  async function handleConnect(receiverId: string) {
    const res = await fetch("/api/messaging/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ receiverId }),
    });
    if (res.ok) {
      setSentIds((prev) => ({ ...prev, [receiverId]: true }));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#226192]" />
            <h1 className="text-2xl font-semibold tracking-tight">
              Flatmate Discovery
            </h1>
          </div>
          <p className="text-sm text-[#5a6672] mt-1">
            Ranked deterministically using hard constraints + weighted lifestyle scores.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#3f4b57] cursor-pointer">
          <input
            type="checkbox"
            checked={includeRejected}
            onChange={(e) => setIncludeRejected(e.target.checked)}
          />
          Show filtered-out candidates (hard constraints)
        </label>
      </div>

      {loading ? (
        <Card className="p-6 text-sm text-[#5a6672]">Calculating compatibility...</Card>
      ) : matches.length === 0 ? (
        <Card className="p-6 text-sm text-[#5a6672]">No flatmate matches found.</Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {matches.map((m) => {
            const p = m.candidate.profile;
            const v = m.candidate.verification;
            const isVerified =
              v.phone_status === "simulated_verified" ||
              v.phone_status === "verified";

            return (
              <Card key={p.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e6eff7] text-xs font-semibold text-[#226192]">
                        {p.full_name
                          .split(" ")
                          .slice(0, 2)
                          .map((n) => n[0])
                          .join("")}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-semibold truncate">{p.full_name}</h2>
                        <p className="text-xs text-[#4e5a66] truncate">
                          {p.occupation ?? "Member"} · {p.preferred_city}
                        </p>
                      </div>
                    </div>

                    {m.hardFilterPassed ? (
                      <Badge variant={m.score >= 80 ? "success" : "primary"} className="font-mono shrink-0">
                        {m.score}%
                      </Badge>
                    ) : (
                      <Badge variant="danger" className="shrink-0">Filtered</Badge>
                    )}
                  </div>

                  <p className="text-xs text-[#4e5a66]">
                    Budget {formatINR(p.budget_min)}–{formatINR(p.budget_max)}
                    {p.community_names?.[0] ? ` · ${p.community_names[0]}` : ""}
                    {isVerified ? " · Verified (Demo)" : ""}
                  </p>

                  {!m.hardFilterPassed && m.rejectionReasons.length > 0 ? (
                    <p className="flex items-start gap-1.5 text-xs text-[#cb0e31]">
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>{m.rejectionReasons[0]}</span>
                    </p>
                  ) : m.sharedPreferences.length > 0 ? (
                    <p className="text-xs text-[#16222f] line-clamp-1">
                      {m.sharedPreferences.slice(0, 2).join(" · ")}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-2 border-t border-[#dcd6ca] pt-2.5">
                  <Link href={`/flatmates/${p.id}`}>
                    <Button size="sm" variant="outline">
                      View Profile
                    </Button>
                  </Link>
                  {m.hardFilterPassed && (
                    <Button
                      size="sm"
                      disabled={sentIds[p.id]}
                      onClick={() => handleConnect(p.id)}
                    >
                      {sentIds[p.id] ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Sent
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3.5 w-3.5" />
                          Connect
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
