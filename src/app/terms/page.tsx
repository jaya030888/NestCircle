import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Terms governing the use of NestCircle flatmate matching, property listings, and trust tools.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#faf8f4] text-[#16222f]">
      <header className="border-b border-[#e3ddd1] bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#245c4b] text-white">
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
          <h1 className="text-3xl font-semibold tracking-tight">
            Terms and Conditions
          </h1>
          <p className="text-sm text-[#5a6672]">
            Please review these terms carefully before using NestCircle.
          </p>
        </div>

        <Card className="p-6 space-y-5 text-sm text-[#3f4b57] leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#16222f]">
              1. Platform Scope
            </h2>
            <p>
              NestCircle provides flatmate compatibility scoring, property discovery,
              combined people-and-property recommendations, and shared-living planning
              tools. NestCircle is not a party to any rental agreement, lease, or sale
              transaction between users, owners, or brokers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#16222f]">
              2. Verification and Safety
            </h2>
            <p>
              Verification badges labeled &ldquo;Simulated&rdquo; or &ldquo;Demo&rdquo;
              indicate demonstration checks only and do not represent independent
              government or background verification. Users are responsible for inspecting
              properties in person and verifying identity and ownership documents before
              making payments or signing agreements.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-semibold text-[#16222f]">
              3. Acceptable Use and Listing Accuracy
            </h2>
            <p>
              Property owners and brokers must provide accurate pricing, availability, and
              contact details. Users may report suspicious listings or block accounts
              through the Trust and Safety tools.
            </p>
          </section>

          <section className="space-y-2 rounded-lg border border-[#fedf89] bg-[#fffaeb] p-4 text-xs text-[#b54708]">
            <h2 className="text-sm font-semibold">
              4. Details Requiring Website Owner Confirmation
            </h2>
            <ul className="list-disc pl-4 space-y-1">
              <li>Governing law and dispute resolution jurisdiction.</li>
              <li>Official legal entity name, registered address, and contact email.</li>
            </ul>
          </section>
        </Card>
      </main>
    </div>
  );
}
