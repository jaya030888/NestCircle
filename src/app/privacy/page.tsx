import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass, ShieldCheck } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How NestCircle collects, processes, and protects profile, preference, and property listing data.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#f4f1ea] text-[#16222f]">
      <header className="border-b border-[#dcd6ca] bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#226192] text-white">
              <Compass className="h-4 w-4" />
            </div>
            <span className="font-semibold">NestCircle</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3f4b57] hover:text-[#16222f]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
        <div className="space-y-2">
          <Badge variant="warning">Owner Review Required Before Public Launch</Badge>
          <h1 className="text-3xl font-semibold tracking-tight">Privacy Policy</h1>
          <p className="text-sm text-[#4e5a66]">
            This policy reflects the actual data flows implemented in the NestCircle
            application.
          </p>
        </div>

        <Card className="p-6 space-y-5 text-sm text-[#3f4b57] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#16222f] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#226192]" />
              1. Information We Collect
            </h2>
            <p>
              When you register or update your profile, NestCircle stores your email
              address, name, role, preferred city and localities, budget range, and
              shared-living preferences (such as cleanliness, noise, sleep schedule, food,
              and smoking preferences). Property owners and brokers also provide property
              descriptions, pricing, address details, and contact details for listings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#16222f]">
              2. Privacy Controls and Profile Visibility
            </h2>
            <p>
              You can control whether your age, gender, workplace or college, and phone
              number are shown to other members in Account Settings. These visibility
              rules are enforced on the server before profile data is returned.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#16222f]">
              3. AI Preference Extraction and Clash Reports
            </h2>
            <p>
              When you use the NestCircle AI Assistant or generate an AI Clash Report,
              your prompt or preference summary is processed on the server using the
              configured Google Gemini API (or the local fallback parser when no API key
              is configured). Extracted preferences are shown for your review before being
              saved.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#16222f]">
              4. Cookies and Local Storage
            </h2>
            <p>
              NestCircle uses essential session cookies (`nc_demo_user_id` in Demo Mode,
              or Supabase Auth session cookies when connected to Supabase) to keep you
              signed in. Optional cookie consent preferences are stored in your browser.
            </p>
          </section>

          <section className="space-y-2 rounded-lg border border-[#fedf89] bg-[#fffaeb] p-4 text-xs text-[#b54708]">
            <h2 className="text-sm font-semibold">
              5. Details Requiring Website Owner Confirmation
            </h2>
            <ul className="list-disc pl-4 space-y-1">
              <li>Registered legal entity name and company registration number.</li>
              <li>Official physical business address and grievance officer details.</li>
              <li>Official privacy support email address and data retention schedule.</li>
            </ul>
          </section>
        </Card>
      </main>
    </div>
  );
}
