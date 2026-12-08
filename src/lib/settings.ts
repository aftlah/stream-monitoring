import { cache } from "react";

import { getSupabaseAdmin } from "@/lib/supabase";
import {
  DEFAULT_APP_SETTINGS,
  type AppSettings,
  type DiscordSettings,
} from "@/types/settings";

const COLUMNS = [
  "discord_enabled",
  "discord_mention_everyone",
  "discord_username",
  "dashboard_url",
  "discord_message",
  "discord_embed_color",
  "discord_footer",
  "hero_title",
  "hero_highlight",
  "hero_description",
  "show_roster",
].join(", ");

/** Reads all settings; falls back to defaults if Supabase is unavailable. */
export const getAppSettings = cache(async (): Promise<AppSettings> => {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("monitor_settings")
      .select(COLUMNS)
      .eq("id", 1)
      .maybeSingle<Record<string, unknown>>();
    if (error) throw new Error(error.message);
    if (!data) return DEFAULT_APP_SETTINGS;

    return {
      discord: {
        enabled: Boolean(data.discord_enabled),
        mentionEveryone: Boolean(data.discord_mention_everyone),
        username: String(data.discord_username),
        dashboardUrl: String(data.dashboard_url),
        message: String(data.discord_message),
        embedColor: String(data.discord_embed_color),
        footer: String(data.discord_footer),
      },
      dashboard: {
        heroTitle: String(data.hero_title),
        heroHighlight: String(data.hero_highlight),
        heroDescription: String(data.hero_description),
        showRoster: Boolean(data.show_roster),
      },
    };
  } catch (err) {
    console.error(
      "monitor_settings read failed, using defaults:",
      err instanceof Error ? err.message : err,
    );
    return DEFAULT_APP_SETTINGS;
  }
});

export async function getDiscordSettings(): Promise<DiscordSettings> {
  return (await getAppSettings()).discord;
}
