import { createClient } from "@supabase/supabase-js";

function getSupabaseUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
}

function getAnonKey() {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
}

export function getSupabaseClient() {
  return createClient(getSupabaseUrl(), getAnonKey());
}

export function createServiceClient() {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createClient(getSupabaseUrl(), serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

export type Channel = {
  id: string;
  channel_id: string;
  title: string;
  thumbnail_url: string;
  created_at: string;
};

export type ChannelStat = {
  id: string;
  channel_id: string;
  date: string;
  total_views: number;
  daily_diff: number | null;
};
