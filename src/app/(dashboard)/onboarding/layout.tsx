import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile Onboarding",
  description: "Set your budget, preferred localities, lifestyle preferences, and hard constraints.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
