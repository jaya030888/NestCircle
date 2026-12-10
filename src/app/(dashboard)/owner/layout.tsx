import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Owner & Broker Portal",
  description: "Manage your rental and sale property listings on NestCircle.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
