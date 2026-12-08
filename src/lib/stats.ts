import type { Streamer } from "@/types/streamer";
import type { MilestoneEntry, TopLiveEntry } from "@/types/stats";

const MILESTONES = [
  1_000, 5_000, 10_000, 50_000, 100_000, 500_000, 1_000_000, 5_000_000,
  10_000_000,
];

/** Only channels at least this far toward their next milestone are listed. */
const MIN_PROGRESS = 0.5;
const TOP_LIVE_LIMIT = 10;
const MILESTONE_LIMIT = 12;

/** Start of the current month in Jakarta time, as an ISO string with offset. */
export function getJakartaMonthStart(now = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  return `${year}-${month}-01T00:00:00+07:00`;
}

export function formatMonthLabel(now = new Date()): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    month: "long",
    year: "numeric",
  })
    .format(now)
    .toUpperCase();
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

/** Short label for a milestone target: 1000 -> "1K", 1000000 -> "1M". */
export function formatTarget(value: number): string {
  if (value >= 1_000_000) return `${value / 1_000_000}M`;
  return `${value / 1_000}K`;
}

export function buildTopLive(
  streamers: Streamer[],
  counts: Record<string, number>,
  liveChannelIds: Set<string>,
): TopLiveEntry[] {
  return streamers
    .map((s) => ({
      channelId: s.channelId,
      name: s.name,
      count: counts[s.channelId] ?? 0,
      isLive: liveChannelIds.has(s.channelId),
    }))
    .filter((e) => e.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, TOP_LIVE_LIMIT);
}

export function buildMilestones(
  streamers: Streamer[],
  subscribers: Record<string, number | undefined>,
): MilestoneEntry[] {
  const entries: MilestoneEntry[] = [];
  for (const s of streamers) {
    const subs = subscribers[s.channelId];
    if (subs === undefined) continue;
    const target = MILESTONES.find((m) => m > subs);
    if (target === undefined) continue;
    const progress = subs / target;
    if (progress < MIN_PROGRESS) continue;
    entries.push({
      channelId: s.channelId,
      name: s.name,
      subscribers: subs,
      target,
      progress,
      remaining: target - subs,
    });
  }
  return entries
    .sort((a, b) => b.progress - a.progress)
    .slice(0, MILESTONE_LIMIT);
}
