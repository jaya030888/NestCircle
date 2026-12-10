import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Flatmate Discovery",
  description: "Discover compatible flatmates ranked by hard constraints and weighted lifestyle scores.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
