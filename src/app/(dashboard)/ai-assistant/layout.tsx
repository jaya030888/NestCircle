import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NestCircle AI Assistant",
  description: "Describe your ideal flat and flatmate in English, Hindi, or Hinglish to extract structured preferences.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
