import React from "react";
import { getCurrentSession } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/AppShell";

export default async function MarketplaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();

  return (
    <AppShell
      user={session?.profile ?? null}
      isDemoMode={session?.isDemoMode ?? false}
    >
      {children}
    </AppShell>
  );
}
