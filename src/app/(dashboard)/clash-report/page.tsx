"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, FileWarning, Sparkles } from "lucide-react";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import { DEMO_IDS } from "@/lib/demo/seed-data";
import type { ClashReport, FlatmateMatchResult } from "@/types/domain";

export default function ClashReportPage() {
  const [candidates, setCandidates] = useState<FlatmateMatchResult[]>([]);
  const [partnerId, setPartnerId] = useState<string>(DEMO_IDS.devika);
  const [reports, setReports] = useState<ClashReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [editRuleText, setEditRuleText] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const p = params.get("partner");

    fetch("/api/matching/flatmates?includeRejected=true")
      .then((r) => r.json())
      .then((j) => {
        setCandidates(j.data ?? []);
        if (p) setPartnerId(p);
      });

    fetch("/api/clash-reports")
      .then((r) => r.json())
      .then((j) => setReports(j.data ?? []));
  }, []);

  async function handleGenerate() {
    setLoading(true);
    try {
      const res = await fetch("/api/clash-reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerUserId: partnerId }),
      });
      if (res.ok) {
        const j = await res.json();
        setReports((prev) => [j.data, ...prev]);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveRule(reportId: string, ruleId: string) {
    const res = await fetch("/api/clash-reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, ruleId, rule_text: editRuleText }),
    });
    if (res.ok) {
      const j = await res.json();
      setReports((prev) => prev.map((r) => (r.id === reportId ? j.data : r)));
      setEditingRuleId(null);
    }
  }

  async function handleToggleAccept(reportId: string, ruleId: string) {
    const res = await fetch("/api/clash-reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, ruleId, toggle_accept: true }),
    });
    if (res.ok) {
      const j = await res.json();
      setReports((prev) => prev.map((r) => (r.id === reportId ? j.data : r)));
    }
  }

  const activeReport = reports[0] ?? null;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <FileWarning className="h-5 w-5 text-[#226192]" />
          <h1 className="text-2xl font-semibold tracking-tight">AI Clash Report</h1>
        </div>
        <p className="text-sm text-[#5a6672] mt-1">
          Identify potential roommate conflicts before moving in and co-create editable
          house rules.
        </p>
      </div>

      {/* Generator Bar */}
      <Card className="p-5 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1 space-y-1">
          <label className="text-xs font-medium text-[#3f4b57]">
            Compare your preferences with a potential flatmate
          </label>
          <Select value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
            {candidates.map((c) => (
              <option key={c.candidate.profile.id} value={c.candidate.profile.id}>
                {c.candidate.profile.full_name} ({c.score}% match)
              </option>
            ))}
          </Select>
        </div>
        <Button onClick={handleGenerate} disabled={loading}>
          <Sparkles className="h-4 w-4" />
          {loading ? "Analyzing..." : "Generate Clash Report"}
        </Button>
      </Card>

      {/* Active Report */}
      {activeReport ? (
        <div className="space-y-6">
          <Card className="p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold">Harmony &amp; Clash Analysis</h2>
                <p className="text-xs text-[#5a6672]">
                  Generated via{" "}
                  {activeReport.generated_by === "gemini"
                    ? "Gemini AI"
                    : "Deterministic Preference Analyzer"}
                </p>
              </div>
              <Badge
                variant={
                  activeReport.overall_harmony_score >= 80
                    ? "success"
                    : activeReport.overall_harmony_score >= 65
                    ? "warning"
                    : "danger"
                }
              >
                Harmony Score: {activeReport.overall_harmony_score}/100
              </Badge>
            </div>

            {activeReport.shared_preferences.length > 0 && (
              <div className="rounded-lg bg-[#e6eff7] border border-[#c4dcd2] p-3.5 space-y-1.5">
                <p className="text-xs font-semibold text-[#1a4b73] flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4" />
                  Shared Preferences
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeReport.shared_preferences.map((s, i) => (
                    <Badge key={i} variant="success">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3">
              <h3 className="text-sm font-semibold">Potential Conflicts</h3>
              {activeReport.conflicts.length === 0 ? (
                <p className="text-xs text-[#2c3b00]">
                  No major lifestyle conflicts detected!
                </p>
              ) : (
                activeReport.conflicts.map((c, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#dcd6ca] bg-[#faf8f4] p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold flex items-center gap-1.5">
                        <AlertTriangle className="h-4 w-4 text-[#b54708]" />
                        {c.area}
                      </span>
                      <Badge
                        variant={
                          c.severity === "high"
                            ? "danger"
                            : c.severity === "medium"
                            ? "warning"
                            : "neutral"
                        }
                      >
                        {c.severity.toUpperCase()} SEVERITY
                      </Badge>
                    </div>
                    <p className="text-xs text-[#3f4b57]">{c.explanation}</p>
                    <p className="text-xs text-[#1a4b73] bg-[#e6eff7]/70 rounded-md p-2">
                      <span className="font-semibold">Suggested Solution: </span>
                      {c.suggestedResolution}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Editable House Rules */}
          <Card className="p-6 space-y-4">
            <div>
              <h2 className="text-base font-semibold">Editable House Rules</h2>
              <p className="text-xs text-[#5a6672]">
                Customize any rule below and mark it agreed before signing a lease.
              </p>
            </div>
            <div className="space-y-3">
              {activeReport.rules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-lg border border-[#dcd6ca] bg-white p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{rule.title}</span>
                      <Badge variant="neutral">{rule.category.replace(/_/g, " ")}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant={rule.is_accepted_a ? "primary" : "outline"}
                        onClick={() => handleToggleAccept(activeReport.id, rule.id)}
                      >
                        {rule.is_accepted_a ? "Agreed ✓" : "Agree"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setEditingRuleId(rule.id);
                          setEditRuleText(rule.rule_text);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>

                  {editingRuleId === rule.id ? (
                    <div className="flex gap-2 pt-1">
                      <Input
                        value={editRuleText}
                        onChange={(e) => setEditRuleText(e.target.value)}
                      />
                      <Button
                        size="sm"
                        onClick={() => handleSaveRule(activeReport.id, rule.id)}
                      >
                        Save
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-[#4c5864]">{rule.rule_text}</p>
                  )}
                </div>
              ))}
            </div>
          </Card>
        </div>
      ) : (
        <Card className="p-8 text-center text-sm text-[#5a6672]">
          Select a flatmate above and click &ldquo;Generate Clash Report&rdquo; to preview
          conflicts and editable house rules.
        </Card>
      )}
    </div>
  );
}
