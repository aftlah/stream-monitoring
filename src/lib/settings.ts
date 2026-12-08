import { getSupabaseAdmin } from "@/lib/supabase";
import {
  DEFAULT_DISCORD_SETTINGS,
  type DiscordSettings,
} from "@/types/settings";

/** Reads Discord settings; falls back to defaults if Supabase is unavailable. */
export async function getDiscordSettings(): Promise<DiscordSettings> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("monitor_settings")
      .select(
        "discord_enabled, discord_mention_everyone, discord_username, dashboard_url",
      )
      .eq("id", 1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return DEFAULT_DISCORD_SETTINGS;

    return {
      enabled: Boolean(data.discord_enabled),
      mentionEveryone: Boolean(data.discord_mention_everyone),
      username: String(data.discord_username),
      dashboardUrl: String(data.dashboard_url),
    };
  } catch (err) {
    console.error(
      "monitor_settings read failed, using defaults:",
      err instanceof Error ? err.message : err,
    );
    return DEFAULT_DISCORD_SETTINGS;
  }
}
