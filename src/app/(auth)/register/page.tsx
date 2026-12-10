"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, ShieldAlert } from "lucide-react";
import { Alert, Button, Card, FormField, Input, Select } from "@/components/ui/primitives";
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
    <div className="min-h-screen flex items-center justify-center bg-[#eae6de] px-4 py-12">
      <div className="w-full max-w-md space-y-6 nc-enter">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#226192] text-white">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-xl font-semibold">NestCircle</span>
          </Link>
          <p className="text-sm text-[#4e5a66]">
            Create your account and choose how you want to use NestCircle.
          </p>
        </div>

        <Card className="p-6 space-y-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField id="reg-name" label="Full Name">
              <Input
                id="reg-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Aditi Sharma"
              />
            </FormField>

            <FormField id="reg-email" label="Email">
              <Input
                id="reg-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="aditi@example.com"
              />
            </FormField>

            <FormField id="reg-password" label="Password">
              <Input
                id="reg-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField id="reg-role" label="Primary Role">
                <Select
                  id="reg-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <option value="flat_seeker">Flat Seeker</option>
                  <option value="existing_flatmate">Existing Flatmate</option>
                  <option value="property_owner">Property Owner</option>
                  <option value="property_broker">Property Broker</option>
                </Select>
              </FormField>
              <FormField id="reg-city" label="City">
                <Select
                  id="reg-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                >
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Pune">Pune</option>
                  <option value="Delhi NCR">Delhi NCR</option>
                  <option value="Hyderabad">Hyderabad</option>
                </Select>
              </FormField>
            </div>

            {error && (
              <Alert variant="error">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-xs text-[#4e5a66]">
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
