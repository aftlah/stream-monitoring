export type DiscordSettings = {
  enabled: boolean;
  mentionEveryone: boolean;
  username: string;
  dashboardUrl: string;
  /** Message body. Placeholders: {streamer}, {title}. */
  message: string;
  /** Embed color as #RRGGBB. */
  embedColor: string;
  /** Embed footer (the time is always shown above it). Placeholders: {streamer}, {title}. */
  footer: string;
};

export type DashboardSettings = {
  heroTitle: string;
  /** Word inside heroTitle shown in the accent color. */
  heroHighlight: string;
  heroDescription: string;
  showRoster: boolean;
};

export type AppSettings = {
  discord: DiscordSettings;
  dashboard: DashboardSettings;
};

export const DEFAULT_DISCORD_SETTINGS: DiscordSettings = {
  enabled: true,
  mentionEveryone: true,
  username: "Rage Share Stream",
  dashboardUrl: "https://rage-live.vercel.app/",
  message: "**{streamer}** is live on YouTube!",
  embedColor: "#FF0000",
  footer:
    "Klik tombol di bawah untuk nonton stream, atau buka dashboard untuk lihat semua streamer RAGE yang sedang live.",
};

export const DEFAULT_DASHBOARD_SETTINGS: DashboardSettings = {
  heroTitle: "RAGE Live Monitor",
  heroHighlight: "Live",
  heroDescription:
    "Pusat pemantauan live streaming. Lihat siapa yang sedang on air dan tonton beberapa stream sekaligus.",
  showRoster: true,
};

export const DEFAULT_APP_SETTINGS: AppSettings = {
  discord: DEFAULT_DISCORD_SETTINGS,
  dashboard: DEFAULT_DASHBOARD_SETTINGS,
};
