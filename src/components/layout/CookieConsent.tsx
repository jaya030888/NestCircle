"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/primitives";

const CONSENT_KEY = "nc_cookie_consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        const id = window.setTimeout(() => setVisible(true), 0);
        return () => window.clearTimeout(id);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  function saveChoice(choice: "essential" | "all") {
    try {
      window.localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Ignore storage access errors
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-16 sm:bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-xl border border-[#d8d1c4] bg-white p-4 shadow-lg sm:flex sm:items-center sm:justify-between sm:gap-4"
    >
      <p className="text-xs text-[#3f4b57] leading-relaxed">
        NestCircle uses essential cookies to keep your session signed in. Optional
        preferences are only stored with your consent. Read our{" "}
        <Link href="/privacy" className="font-medium text-[#226192] underline">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-3 flex shrink-0 items-center gap-2 sm:mt-0">
        <Button size="sm" variant="outline" onClick={() => saveChoice("essential")}>
          Essential Only
        </Button>
        <Button size="sm" onClick={() => saveChoice("all")}>
          Accept All
        </Button>
      </div>
    </aside>
  );
}
