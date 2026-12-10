import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Clash Report & House Rules",
  description: "Analyze potential roommate lifestyle conflicts and co-create editable house rules.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
