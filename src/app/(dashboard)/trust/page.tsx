"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import { Badge, Button, Card, Input, Textarea } from "@/components/ui/primitives";
import { formatLabel } from "@/lib/utils/format";
import type { CheckIn, VerificationRecord } from "@/types/domain";

export default function TrustAndVerificationPage() {
  const [verification, setVerification] = useState<VerificationRecord | null>(null);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [orgLabel, setOrgLabel] = useState("");
  const [monthLabel, setMonthLabel] = useState("January 2027");
  const [harmonyRating, setHarmonyRating] = useState(5);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    fetch("/api/trust")
      .then((r) => r.json())
      .then((j) => {
        setVerification(j.data?.verification ?? null);
        setCheckIns(j.data?.checkIns ?? []);
      });
  }, []);

  async function runSimulatedCheck(type: "phone" | "email" | "org" | "id") {
    const res = await fetch("/api/trust/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, label: type === "org" ? orgLabel : undefined }),
    });
    if (res.ok) {
      const j = await res.json();
      setVerification(j.data);
    }
  }

  async function handleAddCheckIn(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/trust/check-in", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        month_label: monthLabel,
        harmony_rating: Number(harmonyRating),
        cleanliness_rating: Number(harmonyRating),
        noise_rating: Number(harmonyRating),
        notes,
      }),
    });
    if (res.ok) {
      const j = await res.json();
      setCheckIns((prev) => [j.data, ...prev]);
      setNotes("");
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#245c4b]" />
          <h1 className="text-2xl font-semibold tracking-tight">
            Trust &amp; Verification Center
          </h1>
          <Badge variant="warning">Simulated Demo Workflow</Badge>
        </div>
        <p className="text-sm text-[#5a6672] mt-1">
          Transparent verification badges explaining what was checked. No private identity
          documents are stored or exposed publicly.
        </p>
      </div>

      {/* Simulated Verification */}
      {verification && (
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold">Your Verification Badges</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { key: "phone" as const, label: "Phone Number", status: verification.phone_status },
              { key: "email" as const, label: "Email Address", status: verification.email_status },
              { key: "org" as const, label: "College / Workplace", status: verification.org_status },
              { key: "id" as const, label: "Identity Check (Demo)", status: verification.id_status },
            ].map((item) => {
              const verified = item.status !== "unverified" && item.status !== "pending";
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between rounded-lg border border-[#e3ddd1] bg-[#faf8f4] p-3.5"
                >
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-[#5a6672]">{formatLabel(item.status)}</p>
                  </div>
                  {verified ? (
                    <Badge variant="success">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Simulated OK
                    </Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => runSimulatedCheck(item.key)}
                    >
                      Run Demo Check
                    </Button>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            <Input
              placeholder="Optional: College or Company name for org badge"
              value={orgLabel}
              onChange={(e) => setOrgLabel(e.target.value)}
            />
            <Button variant="outline" size="sm" onClick={() => runSimulatedCheck("org")}>
              Simulate Org Check
            </Button>
          </div>
        </Card>
      )}

      {/* Safety Tips & Suspicious Indicators */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5 space-y-2.5">
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#245c4b]" />
            Shared-Living Safety Tips
          </h2>
          <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#4c5864]">
            <li>Always visit the property in person during daylight before paying a deposit.</li>
            <li>Meet potential flatmates in a public cafe first and review a Clash Report.</li>
            <li>Verify owner identity and insist on a written rental agreement.</li>
          </ul>
        </Card>

        <Card className="p-5 space-y-2.5">
          <h2 className="text-sm font-semibold flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 text-[#b54708]" />
            Suspicious Listing Indicators
          </h2>
          <ul className="list-disc pl-4 space-y-1.5 text-xs text-[#4c5864]">
            <li>Rent priced 40%+ below local market average with urgent token-money pressure.</li>
            <li>Refusal to show the flat in person or missing ownership documents.</li>
            <li>Listings marked with community report warnings in NestCircle.</li>
          </ul>
        </Card>
      </div>

      {/* Monthly Harmony Check-ins */}
      <Card className="p-6 space-y-4">
        <h2 className="text-base font-semibold">Monthly Harmony Check-ins</h2>
        <form onSubmit={handleAddCheckIn} className="grid gap-3 sm:grid-cols-3">
          <Input
            value={monthLabel}
            onChange={(e) => setMonthLabel(e.target.value)}
            placeholder="Month (e.g. January 2027)"
          />
          <Input
            type="number"
            min={1}
            max={5}
            value={harmonyRating}
            onChange={(e) => setHarmonyRating(Number(e.target.value))}
            placeholder="Harmony 1-5"
          />
          <Button type="submit">Log Check-in</Button>
          <div className="sm:col-span-3">
            <Textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How are shared chores, quiet hours, and expenses going?"
            />
          </div>
        </form>

        <div className="space-y-2">
          {checkIns.map((c) => (
            <div
              key={c.id}
              className="rounded-lg border border-[#e3ddd1] bg-[#faf8f4] p-3 text-xs flex items-center justify-between"
            >
              <div>
                <span className="font-semibold">{c.month_label}</span>
                {c.notes && <p className="text-[#5a6672] mt-0.5">{c.notes}</p>}
              </div>
              <Badge variant="primary">Harmony {c.harmony_rating}/5</Badge>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
