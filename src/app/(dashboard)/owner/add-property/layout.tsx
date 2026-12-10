import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Add Property Listing",
  description: "Publish a new rental or sale property listing to the NestCircle marketplace.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
