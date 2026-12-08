import type { LiveStream } from "@/types/live-stream";
import {
  DEFAULT_DISCORD_SETTINGS,
  type DiscordSettings,
} from "@/types/settings";

function getDiscordWebhookUrl(): string {
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url || url.trim().length === 0) {
    throw new Error("Missing DISCORD_WEBHOOK_URL environment variable.");
  }

  
  const webhook = new URL(url.trim());
  webhook.searchParams.set("with_components", "true");
  return webhook.toString();
}

function formatFooterTime(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);

  const dayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  const todayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const dayLabel = dayKey === todayKey ? "Today" : dayKey;
  return `${dayLabel} at ${time}`;
}

/** Replaces {streamer} and {title}; unknown placeholders are left untouched. */
export function renderTemplate(
  template: string,
  vars: { streamer: string; title: string },
): string {
  return template
    .replaceAll("{streamer}", vars.streamer)
    .replaceAll("{title}", vars.title);
}

function parseEmbedColor(hex: string): number {
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? parseInt(hex.slice(1), 16) : 0xff0000;
}

/**
 * Sends the live notification. With `test: true` the message is marked as a
 * test and never mentions @everyone, so the admin can preview safely.
 */
export async function sendLiveNotification(
  stream: LiveStream,
  settings: DiscordSettings = DEFAULT_DISCORD_SETTINGS,
  options: { test?: boolean } = {},
): Promise<void> {
  const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(
    stream.videoId,
  )}`;
  const monitorUrl = settings.dashboardUrl;
  const footerTime = formatFooterTime(stream.startedAt);
  const mentionEveryone = settings.mentionEveryone && !options.test;
  const mention = mentionEveryone ? "@everyone\n" : "";
  const testPrefix = options.test ? "**[TEST]** " : "";
  const vars = { streamer: stream.streamerName, title: stream.title };

  const payload = {
    content: `${mention}${testPrefix}${renderTemplate(settings.message, vars)}`,
    allowed_mentions: {
      parse: mentionEveryone ? ["everyone"] : [],
    },
    username: settings.username,
    avatar_url:
      "https://www.youtube.com/s/desktop/1a1db9c0/img/favicon_144x144.png",
    embeds: [
      {
        author: {
          name: stream.streamerName,
          url: watchUrl,
        },
        title: stream.title,
        url: watchUrl,
        color: parseEmbedColor(settings.embedColor),
        image: {
          url: stream.thumbnailUrl,
        },
        footer: {
          text: [footerTime, "", renderTemplate(settings.footer, vars)].join(
            "\n",
          ),
        },
      },
    ],
    components: [
      {
        type: 1, 
        components: [
          {
            type: 2, 
            style: 5, 
            label: "Watch Stream",
            url: watchUrl,
          },
          {
            type: 2,
            style: 5,
            label: "Open Dashboard",
            url: monitorUrl,
          },
        ],
      },
    ],
  };

  const res = await fetch(getDiscordWebhookUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Discord webhook failed (${res.status}): ${body}`);
  }
}
