"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ShieldAlert, UserPlus } from "lucide-react";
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
    <div className="max-w-4xl space-y-8 nc-enter">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Flatmate Discovery
          </h1>
          <p className="text-sm text-[#4e5a66] mt-1">
            Ranked by hard constraints and lifestyle compatibility.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-[#3f4b57] cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={includeRejected}
            onChange={(e) => setIncludeRejected(e.target.checked)}
          />
          Show filtered-out
        </label>
      </div>

      {loading ? (
        <Card className="p-6 text-sm text-[#4e5a66]">Calculating compatibility...</Card>
      ) : matches.length === 0 ? (
        <Card className="p-6 text-sm text-[#4e5a66]">No flatmate matches found.</Card>
      ) : (
        <Card className="divide-y divide-[#dcd6ca]">
          {matches.map((m) => {
            const p = m.candidate.profile;
            const v = m.candidate.verification;
            const isVerified =
              v.phone_status === "simulated_verified" ||
              v.phone_status === "verified";

            return (
              <div
                key={p.id}
                className="p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between hover:bg-[#f4f1ea]/50 transition-colors duration-150"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e6eff7] text-xs font-semibold text-[#226192]">
                    {p.full_name
                      .split(" ")
                      .slice(0, 2)
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/flatmates/${p.id}`}
                        className="text-sm font-semibold hover:text-[#226192] hover:underline"
                      >
                        {p.full_name}
                      </Link>
                      {m.hardFilterPassed ? (
                        <Badge variant={m.score >= 80 ? "success" : "primary"} className="font-mono">
                          {m.score}%
                        </Badge>
                      ) : (
                        <Badge variant="danger">Filtered</Badge>
                      )}
                    </div>

                    <p className="text-xs text-[#4e5a66]">
                      {p.occupation ?? "Member"} · {p.preferred_city} ·{" "}
                      {formatINR(p.budget_min)}–{formatINR(p.budget_max)}
                      {isVerified ? " · Verified" : ""}
                    </p>

                    {!m.hardFilterPassed && m.rejectionReasons.length > 0 ? (
                      <p className="flex items-center gap-1.5 text-xs text-[#cb0e31]">
                        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
                        <span>{m.rejectionReasons[0]}</span>
                      </p>
                    ) : m.sharedPreferences.length > 0 ? (
                      <p className="text-xs text-[#4e5a66] truncate">
                        {m.sharedPreferences.slice(0, 2).join(" · ")}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-13 sm:pl-0">
                  <Link href={`/flatmates/${p.id}`}>
                    <Button size="sm" variant="outline">
                      Profile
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
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}
