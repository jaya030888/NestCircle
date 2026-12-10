import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Compass,
  FileWarning,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { getCurrentSession } from "@/lib/auth/session";
import { getPublicEnv } from "@/config/env";

export const metadata: Metadata = {
  title: "Find Your People. Find Your Place. Live with Trust.",
  description:
    "NestCircle pairs compatible flatmates with rental and sale properties, offering English, Hindi, and Hinglish AI onboarding and Clash Reports.",
  alternates: { canonical: "/" },
};

export default async function LandingPage() {
  const session = await getCurrentSession();
  const appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "NestCircle",
    url: appUrl,
    applicationCategory: "LifestyleApplication",
    description:
      "Flatmate matching, rental and sale property discovery, and shared-living house rules platform.",
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4] text-[#16222f] pb-16 sm:pb-0">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#245c4b] focus:px-3 focus:py-2 focus:text-xs focus:text-white"
      >
        Skip to main content
      </a>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="border-b border-[#e3ddd1] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#245c4b] text-white">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="text-lg font-semibold tracking-tight">NestCircle</span>
          </Link>
          <nav aria-label="Primary" className="flex items-center gap-3">
            <Link
              href="/properties"
              className="hidden sm:inline-block text-sm font-medium text-[#3f4b57] hover:text-[#16222f]"
            >
              Browse Properties
            </Link>
            {session ? (
              <Link href="/dashboard">
                <Button size="sm">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button size="sm" variant="ghost">
                    Log in
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-6">
              <Badge variant="primary">
                Flatmate + Property Discovery Platform
              </Badge>
              <h1 className="text-4xl font-semibold tracking-tight text-[#16222f] sm:text-5xl leading-[1.15]">
                Find Your People. Find Your Place. Live with Trust.
              </h1>
              <p className="text-base sm:text-lg text-[#4c5864] max-w-2xl leading-relaxed">
                NestCircle pairs compatible flatmates with rental and sale properties in
                one place. Describe what you need in English, Hindi, or Hinglish, and get
                combined People + Place recommendations with transparent compatibility
                scores.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href={session ? "/dashboard" : "/login"}>
                  <Button size="lg">
                    {session ? "Open Dashboard" : "Try Live Demo"}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </Link>
                <Link href="/properties">
                  <Button size="lg" variant="outline">
                    Explore Properties
                  </Button>
                </Link>
              </div>
              <div className="flex flex-wrap gap-6 pt-2 text-xs text-[#5a6672]">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#245c4b]" aria-hidden="true" />
                  Deterministic + AI Matching
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#245c4b]" aria-hidden="true" />
                  English, Hindi &amp; Hinglish Assistant
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#245c4b]" aria-hidden="true" />
                  Clash Report &amp; House Rules
                </span>
              </div>
            </div>

            {/* Differentiator Preview Card */}
            <div className="lg:col-span-5">
              <Card className="p-6 space-y-4 bg-white">
                <div className="flex items-center justify-between">
                  <Badge variant="primary">Sample Combined Match</Badge>
                  <span className="text-sm font-semibold text-[#245c4b]">94% Fit</span>
                </div>
                <div className="rounded-lg bg-[#faf8f4] border border-[#e3ddd1] p-4 space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">
                      Aarav (₹7,500 max) + Rohan (₹6,500 max)
                    </span>
                    <span className="text-xs text-[#245c4b] font-medium">
                      93% Flatmate
                    </span>
                  </div>
                  <div className="text-xs text-[#5a6672]">
                    Both non-smokers, early birds, high cleanliness, Koramangala 4th
                    Block.
                  </div>
                  <div className="border-t border-[#e3ddd1] pt-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">Sunlit 2BHK Apartment</p>
                      <p className="text-xs text-[#5a6672]">
                        Total Rent ₹13,000/mo | ₹6,500 each
                      </p>
                    </div>
                    <Badge variant="success">Affordable</Badge>
                  </div>
                </div>
                <p className="text-xs text-[#5a6672]">
                  Instead of searching properties and roommates separately, NestCircle
                  solves both together.
                </p>
              </Card>
            </div>
          </div>
        </section>

        {/* Core Pillars */}
        <section className="border-t border-[#e3ddd1] bg-white py-14">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10 max-w-xl">
              <h2 className="text-2xl font-semibold tracking-tight">
                Built for real shared living
              </h2>
              <p className="mt-2 text-sm text-[#5a6672]">
                Every module works together, from conversational onboarding to post-match
                conflict prevention.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Bot,
                  title: "Hinglish AI Onboarding",
                  desc: "Speak or type naturally in English, Hindi, or Hinglish. Review and edit extracted preferences before saving.",
                },
                {
                  icon: Users,
                  title: "Deterministic Flatmate Engine",
                  desc: "Hard constraints filter deal-breakers first, followed by transparent weighted compatibility scoring.",
                },
                {
                  icon: Sparkles,
                  title: "Combined People + Place",
                  desc: "Matches compatible flatmate pairs with 2BHK/3BHK properties where combined budgets fit comfortably.",
                },
                {
                  icon: Building2,
                  title: "Rental & Sale Marketplace",
                  desc: "Owner and broker listings with smart filters, cost breakdowns, and direct messaging.",
                },
                {
                  icon: FileWarning,
                  title: "Clash Report",
                  desc: "Spots quiet-hours, cleaning, or guest differences early and generates editable house rules.",
                },
                {
                  icon: ShieldCheck,
                  title: "Transparent Trust Badges",
                  desc: "Clear verification status, safety tips, reporting, blocking, and monthly harmony check-ins.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title} className="p-5 space-y-2.5 bg-[#faf8f4]/50">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#e6f0ec] text-[#245c4b]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="text-xs text-[#5a6672] leading-relaxed">{item.desc}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-[#e3ddd1] bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-[#5a6672] sm:flex-row sm:px-6">
          <span>NestCircle: Find Your People. Find Your Place. Live with Trust.</span>
          <div className="flex items-center gap-4">
            <Link href="/properties" className="hover:text-[#16222f]">
              Properties
            </Link>
            <Link href="/privacy" className="hover:text-[#16222f]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#16222f]">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </footer>

      {/* Sticky Mobile CTA */}
      <div className="fixed bottom-0 inset-x-0 z-20 border-t border-[#e3ddd1] bg-white/95 px-4 py-2.5 flex items-center justify-between gap-3 sm:hidden">
        <Link href="/properties" className="flex-1">
          <Button size="sm" variant="outline" className="w-full">
            Browse Flats
          </Button>
        </Link>
        <Link href={session ? "/dashboard" : "/login"} className="flex-1">
          <Button size="sm" className="w-full">
            {session ? "Dashboard" : "Try Demo"}
          </Button>
        </Link>
      </div>
    </div>
  );
}
