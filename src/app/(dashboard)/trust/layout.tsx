import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Trust & Verification Center",
  description: "Manage verification badges, shared-living safety tips, and monthly harmony check-ins.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
