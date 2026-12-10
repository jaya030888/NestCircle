import type { MetadataRoute } from "next";
import { getPublicEnv } from "@/config/env";
import { PropertyRepository } from "@/modules/properties/repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getPublicEnv().NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/properties`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/register`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const repo = new PropertyRepository();
  const { items } = await repo.list({ page: 1, limit: 50 });

  const propertyRoutes: MetadataRoute.Sitemap = items.map((prop) => ({
    url: `${baseUrl}/properties/${prop.id}`,
    lastModified: new Date(prop.updated_at),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...propertyRoutes];
}
