import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account & Privacy Settings",
  description: "Control your public profile visibility and multi-role settings on NestCircle.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
