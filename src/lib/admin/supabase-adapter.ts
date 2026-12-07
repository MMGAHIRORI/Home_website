import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminCollection } from "./config";
import type { AdminAdapter, AdminRow } from "./types";

function normaliseRow(collection: AdminCollection, row: AdminRow): AdminRow {
  const payload: AdminRow = { ...row };
  for (const field of collection.fields) {
    if (field.type === "date" && payload[field.name] === "") {
      payload[field.name] = null;
    }
    if (field.type === "number" && typeof payload[field.name] === "string") {
      const value = Number(payload[field.name]);
      payload[field.name] = Number.isFinite(value) ? value : null;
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
