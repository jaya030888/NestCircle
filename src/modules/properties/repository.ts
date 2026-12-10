import { isSupabaseConfigured } from "@/config/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDemoStore } from "@/lib/demo/store";
import type { Property } from "@/types/domain";
import type { PropertyFilter, PropertyInput } from "./schemas";

export interface PaginatedProperties {
  items: Property[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class PropertyRepository {
  async list(filter: Partial<PropertyFilter> = {}): Promise<PaginatedProperties> {
    const page = filter.page ?? 1;
    const limit = filter.limit ?? 12;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        let query = supabase
          .from("properties")
          .select("*, property_images(*)", { count: "exact" });

        if (filter.listing_type && filter.listing_type !== "all") {
          query = query.eq("listing_type", filter.listing_type);
        }
        if (filter.city) {
          query = query.ilike("city", `%${filter.city}%`);
        }
        if (filter.locality) {
          query = query.ilike("locality", `%${filter.locality}%`);
        }
        if (filter.budget_min !== undefined) {
          query = query.gte("price", filter.budget_min);
        }
        if (filter.budget_max !== undefined) {
          query = query.lte("price", filter.budget_max);
        }
        if (filter.bedrooms !== undefined) {
          query = query.gte("bedrooms", filter.bedrooms);
        }
        if (filter.property_type && filter.property_type !== "all") {
          query = query.eq("property_type", filter.property_type);
        }
        if (filter.sort === "price_asc") {
          query = query.order("price", { ascending: true });
        } else if (filter.sort === "price_desc") {
          query = query.order("price", { ascending: false });
        } else {
          query = query.order("created_at", { ascending: false });
        }

        const from = (page - 1) * limit;
        const { data, count } = await query.range(from, from + limit - 1);
        const items = ((data ?? []) as Array<Property & { property_images?: Property["images"] }>).map((row) => ({
          ...row,
          images: row.property_images ?? [],
        }));
        const total = count ?? items.length;
        return {
          items,
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        };
      }
    }

    const store = getDemoStore();
    let list = [...store.properties];

    if (filter.listing_type && filter.listing_type !== "all") {
      list = list.filter((p) => p.listing_type === filter.listing_type);
    }
    if (filter.city) {
      const c = filter.city.toLowerCase();
      list = list.filter((p) => p.city.toLowerCase().includes(c));
    }
    if (filter.locality) {
      const l = filter.locality.toLowerCase();
      list = list.filter((p) => p.locality.toLowerCase().includes(l));
    }
    if (filter.q) {
      const q = filter.q.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.locality.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (filter.budget_min !== undefined) {
      list = list.filter((p) => p.price >= filter.budget_min!);
    }
    if (filter.budget_max !== undefined) {
      list = list.filter((p) => p.price <= filter.budget_max!);
    }
    if (filter.bedrooms !== undefined) {
      list = list.filter((p) => p.bedrooms >= filter.bedrooms!);
    }
    if (filter.property_type && filter.property_type !== "all") {
      list = list.filter((p) => p.property_type === filter.property_type);
    }
    if (filter.amenities) {
      const req = filter.amenities
        .split(",")
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean);
      if (req.length > 0) {
        list = list.filter((p) =>
          req.every((a) => p.amenities.map((x) => x.toLowerCase()).includes(a))
        );
      }
    }

    if (filter.sort === "price_asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (filter.sort === "price_desc") {
      list.sort((a, b) => b.price - a.price);
    } else {
      list.sort((a, b) => b.created_at.localeCompare(a.created_at));
    }

    const total = list.length;
    const start = (page - 1) * limit;
    return {
      items: list.slice(start, start + limit),
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  async getById(id: string): Promise<Property | null> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return null;
      const { data } = await supabase
        .from("properties")
        .select("*, property_images(*)")
        .eq("id", id)
        .single();
      if (!data) return null;
      const row = data as Property & { property_images?: Property["images"] };
      return { ...row, images: row.property_images ?? [] };
    }
    const store = getDemoStore();
    return store.properties.find((p) => p.id === id) ?? null;
  }

  async listByOwner(ownerId: string): Promise<Property[]> {
    const res = await this.list({ page: 1, limit: 50 });
    return res.items.filter((p) => p.owner_id === ownerId);
  }

  async create(ownerId: string, ownerName: string, input: PropertyInput): Promise<Property> {
    const imageUrls =
      input.image_urls && input.image_urls.length > 0
        ? input.image_urls
        : ["/images/properties/prop-1.svg"];

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new Error("Supabase unavailable");
      const rest = { ...input };
      delete rest.image_urls;
      const { data, error } = await supabase
        .from("properties")
        .insert({
          ...rest,
          owner_id: ownerId,
          verification_status: "pending",
          ownership_doc_status: "pending",
        })
        .select("*")
        .single();
      if (error) throw new Error(error.message);

      const prop = data as Property;
      const imgRows = imageUrls.map((url, idx) => ({
        property_id: prop.id,
        url,
        caption: `Photo ${idx + 1}`,
        sort_order: idx,
      }));
      await supabase.from("property_images").insert(imgRows);
      return { ...prop, images: imgRows.map((r, i) => ({ ...r, id: `img-${i}` })) };
    }

    const store = getDemoStore();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const rest = { ...input };
    delete rest.image_urls;
    const newProp: Property = {
      id,
      owner_id: ownerId,
      owner_name: ownerName,
      ...rest,
      verification_status: "pending",
      ownership_doc_status: "pending",
      report_count: 0,
      is_demo: true,
      images: imageUrls.map((url, idx) => ({
        id: `${id}-img-${idx}`,
        property_id: id,
        url,
        caption: `Photo ${idx + 1}`,
        sort_order: idx,
      })),
      created_at: now,
      updated_at: now,
    };
    store.properties.unshift(newProp);
    return newProp;
  }

  async update(
    propertyId: string,
    ownerId: string,
    input: Partial<PropertyInput>
  ): Promise<Property> {
    const existing = await this.getById(propertyId);
    if (!existing) throw new Error("NOT_FOUND");
    if (existing.owner_id !== ownerId) throw new Error("FORBIDDEN");

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new Error("Supabase unavailable");
      const rest = { ...input };
      delete rest.image_urls;
      const { data, error } = await supabase
        .from("properties")
        .update({ ...rest, updated_at: new Date().toISOString() })
        .eq("id", propertyId)
        .eq("owner_id", ownerId)
        .select("*, property_images(*)")
        .single();
      if (error) throw new Error(error.message);
      const row = data as Property & { property_images?: Property["images"] };
      return { ...row, images: row.property_images ?? [] };
    }

    const store = getDemoStore();
    const idx = store.properties.findIndex((p) => p.id === propertyId);
    const { image_urls, ...rest } = input;
    const updated: Property = {
      ...store.properties[idx],
      ...rest,
      images: image_urls
        ? image_urls.map((url, i) => ({
            id: `${propertyId}-img-${i}`,
            property_id: propertyId,
            url,
            caption: `Photo ${i + 1}`,
            sort_order: i,
          }))
        : store.properties[idx].images,
      updated_at: new Date().toISOString(),
    };
    store.properties[idx] = updated;
    return updated;
  }

  async remove(propertyId: string, ownerId: string): Promise<void> {
    const existing = await this.getById(propertyId);
    if (!existing) throw new Error("NOT_FOUND");
    if (existing.owner_id !== ownerId) throw new Error("FORBIDDEN");

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new Error("Supabase unavailable");
      const { error } = await supabase
        .from("properties")
        .delete()
        .eq("id", propertyId)
        .eq("owner_id", ownerId);
      if (error) throw new Error(error.message);
      return;
    }

    const store = getDemoStore();
    store.properties = store.properties.filter((p) => p.id !== propertyId);
  }

  async toggleFavourite(userId: string, propertyId: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) throw new Error("Supabase unavailable");
      const { data } = await supabase
        .from("favourites")
        .select("id")
        .eq("user_id", userId)
        .eq("property_id", propertyId)
        .maybeSingle();
      if (data) {
        await supabase.from("favourites").delete().eq("id", data.id);
        return false;
      } else {
        await supabase.from("favourites").insert({ user_id: userId, property_id: propertyId });
        return true;
      }
    }

    const store = getDemoStore();
    const idx = store.favourites.findIndex(
      (f) => f.user_id === userId && f.property_id === propertyId
    );
    if (idx >= 0) {
      store.favourites.splice(idx, 1);
      return false;
    }
    store.favourites.push({ user_id: userId, property_id: propertyId });
    return true;
  }

  async listFavouriteIds(userId: string): Promise<string[]> {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return [];
      const { data } = await supabase
        .from("favourites")
        .select("property_id")
        .eq("user_id", userId);
      return (data ?? []).map((r) => r.property_id as string);
    }
    const store = getDemoStore();
    return store.favourites
      .filter((f) => f.user_id === userId)
      .map((f) => f.property_id);
  }
}
