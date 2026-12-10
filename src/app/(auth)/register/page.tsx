"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, ShieldAlert } from "lucide-react";
import { Button, Card, Input, Select } from "@/components/ui/primitives";
import type { UserRole } from "@/types/domain";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("flat_seeker");
  const [city, setCity] = useState("Bengaluru");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          role,
          preferred_city: city,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Registration failed");
        return;
      }
      router.push(
        role === "property_owner" || role === "property_broker"
          ? "/owner"
          : "/onboarding"
      );
      router.refresh();
    } catch {
      setError("Network error during registration.");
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
            Create your account and choose how you want to use NestCircle.
          </p>
        </div>

        <Card className="p-6 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#3f4b57]">Full Name</label>
              <Input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aditi Sharma"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#3f4b57]">Email</label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aditi@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[#3f4b57]">Password</label>
              <Input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#3f4b57]">Primary Role</label>
                <Select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <option value="flat_seeker">Flat Seeker</option>
                  <option value="existing_flatmate">Existing Flatmate</option>
                  <option value="property_owner">Property Owner</option>
                  <option value="property_broker">Property Broker</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#3f4b57]">City</label>
                <Select value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Pune">Pune</option>
                  <option value="Delhi NCR">Delhi NCR</option>
                  <option value="Hyderabad">Hyderabad</option>
                </Select>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-[#fecdca] bg-[#fef3f2] p-3 text-xs text-[#cb0e31]">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-xs text-[#5a6672]">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-[#226192] hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
