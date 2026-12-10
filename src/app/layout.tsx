import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { getPublicEnv } from "@/config/env";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const appUrl = getPublicEnv().NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "NestCircle | Find Your People. Find Your Place. Live with Trust.",
    template: "%s | NestCircle",
  },
  description:
    "Flatmate matching, verified rental and sale property discovery, combined people-and-place recommendations, and shared-living tools.",
  alternates: {
    canonical: "./",
  },
  openGraph: {
    type: "website",
    siteName: "NestCircle",
    title: "NestCircle | Find Your People. Find Your Place. Live with Trust.",
    description:
      "Flatmate matching, verified rental and sale property discovery, combined people-and-place recommendations, and shared-living tools.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NestCircle | Find Your People. Find Your Place. Live with Trust.",
    description:
      "Flatmate matching, verified rental and sale property discovery, combined people-and-place recommendations, and shared-living tools.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#eae6de] text-[#16222f]">
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
