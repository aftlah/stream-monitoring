export type DiscordSettings = {
  enabled: boolean;
  mentionEveryone: boolean;
  username: string;
  dashboardUrl: string;
};

export const DEFAULT_DISCORD_SETTINGS: DiscordSettings = {
  enabled: true,
  mentionEveryone: true,
  username: "Rage Share Stream",
  dashboardUrl: "https://rage-live.vercel.app/",
};
