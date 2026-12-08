import { cache } from "react";

import { getSupabaseAdmin } from "@/lib/supabase";
import type { Streamer } from "@/types/streamer";

/** Streamers managed from the admin panel (Supabase). Throws on failure. */
export async function getStoredStreamers(): Promise<Streamer[]> {
  const { data, error } = await getSupabaseAdmin()
    .from("monitor_streamers")
    .select("channel_id, name")
    .order("created_at", { ascending: true })
    .order("name", { ascending: true });
  if (error) {
    throw new Error(`Supabase monitor_streamers read failed: ${error.message}`);
  }
  return (data ?? []).map((row) => ({
    name: String(row.name),
    channelId: String(row.channel_id),
  }));
}

/**
 * Monitored channels. Failures are thrown, not swallowed: returning an empty
 * list on an outage would make the notifier think every stream has ended.
 */
export const getMonitoredStreamers = cache(getStoredStreamers);
