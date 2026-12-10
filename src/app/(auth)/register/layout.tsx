import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register on NestCircle as a flat seeker, existing flatmate, property owner, or broker.",
  alternates: { canonical: "/register" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
