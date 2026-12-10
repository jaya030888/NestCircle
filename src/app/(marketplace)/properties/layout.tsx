import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Property Marketplace",
  description: "Browse rental and sale properties across Bengaluru and Mumbai with transparent verification badges.",
  alternates: { canonical: "/properties" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
