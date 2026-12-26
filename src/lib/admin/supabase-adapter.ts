import { allRows } from "./operations";
import { validatedPin, profileLink } from "../visitor";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminCollection } from "./config";
import type { AdminAdapter, AdminRow } from "./types";
import type { AdminRole } from "./auth";
import {
  isPublicStreamUrl,
  isSafeHttpsUrl,
  normaliseLiveStream,
} from "@/lib/live-stream";

interface AdapterOptions {
  userId?: string | null;
  role?: AdminRole | null;
}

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

    if ((field.type === "date" || field.type === "datetime") && (raw === "" || raw == null)) {
      payload[field.name] = null;
    } else if (field.type === "datetime") {
      const text = String(raw ?? "").trim();
      const timestamp = text ? new Date(text).getTime() : NaN;
      if (!Number.isFinite(timestamp)) {
        throw new Error(`Enter a valid date and time for ${field.label}.`);
      }
      payload[field.name] = new Date(timestamp).toISOString();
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
    } else if (
      field.name === "image" ||
      field.name === "src" ||
      field.name === "thumbnail_url"
    ) {
      payload[field.name] = normaliseImagePath(raw);
    } else if (field.type === "boolean") {
      payload[field.name] = Boolean(raw);
    } else {
      payload[field.name] = raw;
    }
  }
  return payload;
}

function migrationHint(message: string): Error {
  if (/seva_requests/.test(message) && /schema cache|does not exist/i.test(message))
    return new Error("Apply supabase/seva-requests.sql to enable Puja and Seva requests.");
  if (/daily_darshan|aarti_schedule/.test(message) && /duplicate key/i.test(message))
    return new Error("This date and session or weekly schedule already exists. Edit the existing entry instead.");
  if (/daily_darshan|aarti_schedule/.test(message) && /schema cache|does not exist/i.test(message))
    return new Error("Apply supabase/daily-darshan.sql before using Daily Darshan and Aarti Schedule.");
  if (
    /created_by/i.test(message) ||
    /live_streams/i.test(message) ||
    /login_attempts/i.test(message) ||
    /youtube_channel_id/i.test(message) ||
    /social_section_enabled/i.test(message)
  ) {
    return new Error(
      "The database is missing a recent security/live-streaming migration. Run the latest supabase/schema.sql in the Supabase SQL editor, then try again.",
    );
  }
  return new Error(message);
}

function validateLiveStreamPayload(payload: AdminRow) {
  const normalised = normaliseLiveStream(
    payload.platform,
    payload.stream_url,
    payload.stream_id,
  );

  if ("error" in normalised) {
    throw new Error(normalised.error);
  }

  payload.platform = normalised.platform;
  payload.stream_url = normalised.streamUrl;
  payload.stream_id = normalised.streamId;

  const status = payload.status;
  if (status === "live" && !normalised.streamUrl) {
    throw new Error(
      "A live session needs a public HTTPS stream URL before it can be marked live.",
    );
  }

  if (status === "scheduled" && payload.published === true && !payload.scheduled_at) {
    throw new Error(
      "A published scheduled session needs a date and time.",
    );
  }

  const recordingUrl = String(payload.recording_url ?? "").trim();
  if (recordingUrl && !isPublicStreamUrl(recordingUrl)) {
    throw new Error(
      "The recording URL must be a public HTTPS address without private keys or tokens.",
    );
  }
  payload.recording_url = recordingUrl;
}

const SOCIAL_URL_FIELDS = [
  "youtube_url",
  "facebook_url",
  "instagram_url",
  "whatsapp_href",
] as const;

function validateSettingsPayload(payload: AdminRow) {
  for (const field of SOCIAL_URL_FIELDS) {
    const value = String(payload[field] ?? "").trim();
    if (value && !isSafeHttpsUrl(value)) {
      throw new Error(
        `${field.replace(/_url$|_href$/, "").replace(/_/g, " ")} must be a public HTTPS address.`,
      );
    }
    payload[field] = value;
  }

  const pin = String(payload.map_pin ?? "").trim();
  if (pin && !validatedPin(pin)) throw new Error("Enter a valid latitude, longitude pair for the entrance.");
  payload.map_pin = validatedPin(pin) ?? "";
  for (const network of ["youtube", "facebook", "instagram"] as const) {
    const url = payload[network + "_url"];
    if (url && !profileLink(network, url)) throw new Error("Enter an official HTTPS profile on " + network + " or leave it blank.");
  }
  const mapEmbed = String(payload.map_embed_url ?? "").trim();
  if (mapEmbed && !isSafeHttpsUrl(mapEmbed)) {
    throw new Error("The Google Maps embed URL must use HTTPS.");
  }

  const channelId = String(payload.youtube_channel_id ?? "").trim();
  if (channelId && !/^UC[A-Za-z0-9_-]{22}$/.test(channelId)) {
    throw new Error(
      "The YouTube channel ID should start with 'UC' and be 24 characters long.",
    );
  }
  payload.youtube_channel_id = channelId;
}

export function createSupabaseAdapter(
  client: SupabaseClient,
  options: AdapterOptions = {},
): AdminAdapter {
  const userId = options.userId ?? null;
  const role = options.role ?? null;
  const canManageAll = role === null || role === "owner" || role === "admin";

  function canManage(collection: AdminCollection, row: AdminRow): boolean {
    if (canManageAll) return true;
    if (!userId || !collection.ownership) return false;
    return typeof row.created_by === "string" && row.created_by === userId;
  }

  async function existingOwner(
    collection: AdminCollection,
    id: unknown,
  ): Promise<string | null> {
    if (typeof id !== "string" || !id) {
      throw new Error("Missing record id.");
    }

    const { data, error } = await client
      .from(collection.table)
      .select("created_by")
      .eq("id", id)
      .maybeSingle();

    if (error) throw migrationHint(error.message);
    if (!data) throw new Error("Record not found.");
    return typeof data.created_by === "string" ? data.created_by : null;
  }

  async function assertCanWrite(
    collection: AdminCollection,
    id: unknown,
  ): Promise<void> {
    if (canManageAll) return;
    if (!userId) {
      throw new Error("You must be signed in to modify records.");
    }
    const owner = await existingOwner(collection, id);
    if (owner !== userId) {
      throw new Error(
        "You can only edit or delete records that you created. Ask an administrator for help.",
      );
    }
  }

  return {
    mode: "supabase",
    operations: role === "admin" || role === "owner" ? client : undefined,
    role,
    userId,
    canManage,
    async count(collection: AdminCollection) {
      const {count,error}=await client.from(collection.table).select("*",{count:"exact",head:true});
      if(error) throw error;
      return count;
    },
    async list(collection: AdminCollection) {
      if (["donation_inquiries","event_registrations","seva_requests"].includes(collection.key)) {
        const records = await allRows<{id:string;created_at:string}>(client,collection.table,"*");
        return records.sort((a,b)=>b.created_at.localeCompare(a.created_at));
      }
      let query = client.from(collection.table).select("*");
      if (collection.key === "daily_darshan") {
        query = query.order("day", { ascending: false }).order("session");
      } else if (collection.key === "aarti_schedule") {
        query = query.order("day", {ascending:false, nullsFirst:true}).order("weekday");
      } else if (collection.key === "gallery") {
        query = query.order("sort_order", { ascending: true });
      } else if (!collection.singleton) {
        query = query.order("created_at", { ascending: false });
      } else {
        query = query.limit(1);
      }
      const { data, error } = await query;
      if (error) throw migrationHint(error.message);
      return (data ?? []) as AdminRow[];
    },
    async save(collection: AdminCollection, row: AdminRow) {
      const payload = normaliseRow(collection, row);
      const id = payload.id;
      delete payload.id;
      delete payload.created_at;
      delete payload.updated_at;

      if (collection.key === "live_streams") {
        validateLiveStreamPayload(payload);
      }

      if (collection.key === "settings") {
        validateSettingsPayload(payload);
      }

      if (collection.singleton) {
        if (!canManageAll) {
          throw new Error(
            "Only an administrator or owner can change site settings.",
          );
        }

        const { data, error } = await client
          .from(collection.table)
          .upsert({ ...payload, id: 1 }, { onConflict: "id" })
          .select("*")
          .single();
        if (error) throw migrationHint(error.message);
        return data as AdminRow;
      }

      if (typeof id === "string" && id.length > 0) {
        if (!canManageAll && !collection.ownership) {
          throw new Error(
            "Only an administrator or owner can change this record.",
          );
        }
        await assertCanWrite(collection, id);

        if (collection.key === "seva_requests") {
          if (!row.updated_at) throw new Error("Refresh the requests before making a decision.");
          const {data,error} = await client.from(collection.table).update(payload)
            .eq("id",id).eq("updated_at",row.updated_at).select("*").maybeSingle();
          if (error) throw migrationHint(error.message);
          if (!data) throw new Error("This request changed. Close the form and refresh before reviewing it again.");
          return data as AdminRow;
        }

        const { data, error } = await client
          .from(collection.table)
          .update(payload)
          .eq("id", id)
          .select("*")
          .single();
        if (error) throw migrationHint(error.message);
        return data as AdminRow;
      }

      if (!canManageAll && !userId) {
        throw new Error("You must be signed in to create records.");
      }

      const { data, error } = await client
        .from(collection.table)
        .insert({
          ...payload,
          ...(userId ? { created_by: userId } : {}),
        })
        .select("*")
        .single();
      if (error) throw migrationHint(error.message);
      return data as AdminRow;
    },
    async remove(collection: AdminCollection, row: AdminRow) {
      const id = row.id;
      if (typeof id !== "string" || !id) throw new Error("Missing record id.");
      if (!canManageAll && !collection.ownership) {
        throw new Error(
          "Only an administrator or owner can delete this record.",
        );
      }
      await assertCanWrite(collection, id);

      const { error } = await client.from(collection.table).delete().eq("id", id);
      if (error) throw migrationHint(error.message);
    },
  };
}
