import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/config/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getPublicEnv().NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/properties", "/privacy", "/terms", "/login", "/register"],
        disallow: [
          "/api/",
          "/dashboard",
          "/onboarding",
          "/settings",
          "/messages",
          "/owner",
          "/ai-assistant",
          "/clash-report",
          "/trust",
          "/flatmates",
          "/recommendations",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
