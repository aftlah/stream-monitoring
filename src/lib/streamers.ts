import { cache } from "react";

import { getSupabaseAdmin } from "@/lib/supabase";
import type { Streamer } from "@/types/streamer";

import streamersJson from "../../data/streamers.json";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseStreamer(input: unknown): Streamer {
  if (!isRecord(input)) {
    throw new Error("Invalid streamer entry: expected object.");
  }
  const name = input.name;
  const channelId = input.channelId;
  if (typeof name !== "string" || name.trim().length === 0) {
    throw new Error("Invalid streamer entry: missing name.");
  }
  if (typeof channelId !== "string" || channelId.trim().length === 0) {
    throw new Error("Invalid streamer entry: missing channelId.");
  }

  return {
    name: name.trim(),
    channelId: channelId.trim(),
  };
}

/** Streamers from /data/streamers.json: initial seed and fallback. */
export function getSeedStreamers(): Streamer[] {
  if (!Array.isArray(streamersJson)) {
    throw new Error("/data/streamers.json must be a JSON array.");
  }
  return streamersJson.map(parseStreamer);
}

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
 * Supabase is the source of truth once the admin has streamers stored there.
 * Until then (or if Supabase is unreachable) fall back to streamers.json.
 */
export const getMonitoredStreamers = cache(async (): Promise<Streamer[]> => {
  try {
    const stored = await getStoredStreamers();
    if (stored.length > 0) return stored;
  } catch (err) {
    console.error(err instanceof Error ? err.message : err);
  }
  return getSeedStreamers();
});
