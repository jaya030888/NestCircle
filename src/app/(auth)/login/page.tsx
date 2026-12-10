"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, ShieldAlert } from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { DEMO_IDS } from "@/lib/demo/seed-data";

const DEMO_QUICK_ACCOUNTS = [
  {
    id: DEMO_IDS.aarav,
    name: "Aarav Mehta (Demo)",
    role: "Flat Seeker • ₹5.5k–7.5k • Koramangala",
  },
  {
    id: DEMO_IDS.neha,
    name: "Neha Gupta (Demo)",
    role: "Existing Flatmate • Koramangala 2BHK",
  },
  {
    id: DEMO_IDS.ownerRajeshwari,
    name: "Rajeshwari Properties (Demo)",
    role: "Property Owner • Bengaluru",
  },
  {
    id: DEMO_IDS.brokerHorizon,
    name: "Horizon Homes (Demo)",
    role: "Property Broker • Bengaluru & Mumbai",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("aarav.mehta@demo.nestcircle.in");
  const [password, setPassword] = useState("NestCircleDemo@123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Login failed");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while logging in.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoSwitch(userId: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/demo-switch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Demo login unavailable");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#faf8f4] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#226192] text-white">
              <Compass className="h-5 w-5" />
            </div>
            <span className="text-xl font-semibold">NestCircle</span>
          </Link>
          <p className="text-sm text-[#5a6672]">
            Sign in to access your matches, properties, and Clash Reports.
          </p>
        </div>

        <Card className="p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#3f4b57]">Email</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#3f4b57]">Password</label>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-[#fecdca] bg-[#fef3f2] p-3 text-xs text-[#cb0e31]">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="border-t border-[#dcd6ca] pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#3f4b57]">
                Quick Demo Accounts
              </span>
              <Badge variant="warning">Demo Mode</Badge>
            </div>
            <div className="grid gap-2">
              {DEMO_QUICK_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoSwitch(acc.id)}
                  className="flex flex-col items-start rounded-lg border border-[#dcd6ca] bg-[#faf8f4] px-3 py-2 text-left hover:bg-[#efe9dc] transition-colors cursor-pointer"
                >
                  <span className="text-xs font-semibold text-[#16222f]">
                    {acc.name}
                  </span>
                  <span className="text-[11px] text-[#5a6672]">{acc.role}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-[#5a6672]">
            New to NestCircle?{" "}
            <Link href="/register" className="font-medium text-[#226192] hover:underline">
              Create an account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
