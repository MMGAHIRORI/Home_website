import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminCollection } from "./config";
import type { AdminAdapter, AdminRow } from "./types";

function cleanSlug(raw: unknown): string {
  return String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "")
    .replace(/\s+/g, "-");
}

function normaliseImagePath(raw: unknown): string {
  const value = String(raw ?? "").trim();
  if (!value) return "";
  if (/^(images|brand)\//i.test(value)) return `/${value}`;
  return value;
}

function normaliseRow(collection: AdminCollection, row: AdminRow): AdminRow {
  const payload: AdminRow = {};
  if (row.id !== undefined && row.id !== null) {
    payload.id = row.id;
  }

  for (const field of collection.fields) {
    if (field.readOnly) continue;
    const raw = row[field.name];

    if (field.type === "date" && raw === "") {
      payload[field.name] = null;
    } else if (field.type === "number") {
      if (raw === null || raw === undefined || raw === "") {
        payload[field.name] = field.name === "sort_order" ? 0 : null;
      } else {
        const value = Number(raw);
        payload[field.name] = Number.isFinite(value)
          ? Math.trunc(value)
          : field.name === "sort_order"
            ? 0
            : null;
      }
    } else if (field.name === "slug") {
      payload[field.name] = cleanSlug(raw);
    } else if (field.name === "image" || field.name === "src") {
      payload[field.name] = normaliseImagePath(raw);
    } else {
      payload[field.name] = raw;
    }
  }
  return payload;
}

export function createSupabaseAdapter(
  client: SupabaseClient,
): AdminAdapter {
  return {
    mode: "supabase",
    async list(collection: AdminCollection) {
      let query = client.from(collection.table).select("*");
      if (collection.key === "gallery") {
        query = query.order("sort_order", { ascending: true });
      } else if (!collection.singleton) {
        query = query.order("created_at", { ascending: false });
      } else {
        query = query.limit(1);
      }
      const { data, error } = await query;
      if (error) throw new Error(error.message);
      return (data ?? []) as AdminRow[];
    },
    async save(collection: AdminCollection, row: AdminRow) {
      const payload = normaliseRow(collection, row);
      const id = payload.id;
      delete payload.id;
      delete payload.created_at;
      delete payload.updated_at;

      if (collection.singleton) {
        const { data, error } = await client
          .from(collection.table)
          .upsert({ ...payload, id: 1 }, { onConflict: "id" })
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        return data as AdminRow;
      }

      if (typeof id === "string" && id.length > 0) {
        const { data, error } = await client
          .from(collection.table)
          .update(payload)
          .eq("id", id)
          .select("*")
          .single();
        if (error) throw new Error(error.message);
        return data as AdminRow;
      }

      const { data, error } = await client
        .from(collection.table)
        .insert(payload)
        .select("*")
        .single();
      if (error) throw new Error(error.message);
      return data as AdminRow;
    },
    async remove(collection: AdminCollection, row: AdminRow) {
      const id = row.id;
      if (typeof id !== "string" || !id) throw new Error("Missing record id.");
      const { error } = await client.from(collection.table).delete().eq("id", id);
      if (error) throw new Error(error.message);
    },
  };
}
