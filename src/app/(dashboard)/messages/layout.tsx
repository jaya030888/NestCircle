import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Connections & Messages",
  description: "Manage flatmate connection requests and message owners or potential flatmates.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
