import type { AdminCollection } from "./config";

export type AdminRow = Record<string, unknown>;

export interface AdminAdapter {
  mode: "supabase" | "local";
  list(collection: AdminCollection): Promise<AdminRow[]>;
  save(collection: AdminCollection, row: AdminRow): Promise<AdminRow>;
  remove(collection: AdminCollection, row: AdminRow): Promise<void>;
}

export interface LoginState {
  error?: string;
}
