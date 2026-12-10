import { z } from "zod";

export const propertyInputSchema = z.object({
  listing_type: z.enum(["rent", "sale"]),
  title: z.string().min(5).max(140),
  description: z.string().min(10).max(2000),
  city: z.string().min(2).max(60),
  locality: z.string().min(2).max(80),
  address: z.string().min(5).max(200),
  price: z.number().int().positive(),
  security_deposit: z.number().int().min(0).default(0),
  bedrooms: z.number().int().min(1).max(15),
  bathrooms: z.number().int().min(1).max(15),
  furnishing: z.enum(["furnished", "semi_furnished", "unfurnished"]),
  amenities: z.array(z.string().max(40)).max(20).default([]),
  available_rooms: z.number().int().min(0).max(15).default(1),
  total_occupancy: z.number().int().min(1).max(20).default(2),
  current_occupants: z.number().int().min(0).max(20).default(0),
  available_from: z.string().min(4),
  property_type: z.enum([
    "apartment",
    "independent_house",
    "pg",
    "studio",
    "villa",
  ]),
  contact_phone: z.string().min(7).max(20),
  contact_email: z.string().email(),
  image_urls: z.array(z.string().min(1)).max(8).optional(),
});

export const propertyFilterSchema = z.object({
  listing_type: z.enum(["rent", "sale", "all"]).default("all"),
  city: z.string().optional(),
  locality: z.string().optional(),
  q: z.string().optional(),
  budget_min: z.coerce.number().int().min(0).optional(),
  budget_max: z.coerce.number().int().min(0).optional(),
  bedrooms: z.coerce.number().int().min(1).optional(),
  property_type: z
    .enum(["apartment", "independent_house", "pg", "studio", "villa", "all"])
    .default("all"),
  amenities: z.string().optional(), // comma-separated
  sort: z.enum(["price_asc", "price_desc", "newest"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type PropertyInput = z.infer<typeof propertyInputSchema>;
export type PropertyFilter = z.infer<typeof propertyFilterSchema>;
