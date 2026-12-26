import type { AdminRole } from "./auth";
import type { AdminCollection } from "./config";

export type AdminRow = Record<string, unknown>;

export interface AdminAdapter {
  mode: "supabase" | "local";
  operations?: import("@supabase/supabase-js").SupabaseClient;
  role?: AdminRole | null;
  userId?: string | null;
  count?(collection: AdminCollection): Promise<number | null>;
  list(collection: AdminCollection): Promise<AdminRow[]>;
  save(collection: AdminCollection, row: AdminRow): Promise<AdminRow>;
  remove(collection: AdminCollection, row: AdminRow): Promise<void>;
  /**
   * UI-level ownership hint. The real boundary is Supabase RLS; this only
   * hides controls that the database would reject.
   */
  canManage?(collection: AdminCollection, row: AdminRow): boolean;
}

export interface LoginState {
  error?: string;
}
