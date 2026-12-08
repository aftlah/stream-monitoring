import { AppHeader } from "@/components/app-header";
import { AppFooter } from "@/components/app-footer";
import { DashboardShell } from "@/components/dashboard-shell";
import { EmptyState } from "@/components/empty-state";
import { LiveHero } from "@/components/live-hero";
import { MilestoneSection } from "@/components/milestone-section";
import { NameTicker } from "@/components/name-ticker";
import { TopLiveSection } from "@/components/top-live-section";
import { getAppSettings } from "@/lib/settings";
import { getMonitoredStreamers } from "@/lib/streamers";
import {
  buildMilestones,
  buildTopLive,
  formatMonthLabel,
  getJakartaMonthStart,
} from "@/lib/stats";
import {
  getChannelInfo,
  getLiveCountsSince,
  getLiveStreamsForStreamers,
} from "@/lib/youtube";
import type { LiveStream } from "@/types/live-stream";
import type { Streamer } from "@/types/streamer";

export const revalidate = 60;

export default async function Home({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const settings = await getAppSettings();

  const multiviewEnabled = resolvedSearchParams?.mv !== "0";
  // An explicit ?sb= (set by the toggle button) wins over the admin default.
  const sbParam = resolvedSearchParams?.sb;
  const sidebarHidden =
    sbParam === "0" ? true : sbParam === "1" ? false : !settings.dashboard.showRoster;

  const watchParam = resolvedSearchParams?.watch;
  const requestedWatchIds = Array.isArray(watchParam)
    ? watchParam
    : typeof watchParam === "string" && watchParam.length > 0
      ? [watchParam]
      : [];

  let monitored: Streamer[] = [];
  let loadError: string | null = null;
  try {
    monitored = await getMonitoredStreamers();
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Unknown database error.";
  }

  if (loadError || monitored.length === 0) {
    return (
      <div id="top" className="min-h-screen bg-background text-foreground">
        <AppHeader />
        <main
          id="content"
          className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6"
        >
          <div className="space-y-6">
            <EmptyState
              title={
                loadError
                  ? "Unable to load monitored channels"
                  : "No monitored channels configured"
              }
              description={
                loadError ??
                "Add channels from the /admin panel to start monitoring."
              }
            />
          </div>
        </main>
        <AppFooter />
      </div>
    );
  }

  const channelIds = monitored.map((s) => s.channelId);
  const [channelInfo, monthlyLiveCounts] = await Promise.all([
    getChannelInfo(channelIds),
    getLiveCountsSince(channelIds, getJakartaMonthStart()),
  ]);
  const avatars: Record<string, string> = {};
  const subscribers: Record<string, number | undefined> = {};
  for (const [id, info] of Object.entries(channelInfo)) {
    if (info.avatarUrl) avatars[id] = info.avatarUrl;
    subscribers[id] = info.subscribers;
  }

  let liveStreams: LiveStream[] = [];
  let apiError: string | null = null;

  try {
    liveStreams = await getLiveStreamsForStreamers(monitored);
  } catch (err) {
    apiError = err instanceof Error ? err.message : "Unknown YouTube API error.";
  }

  const topLive = buildTopLive(
    monitored,
    monthlyLiveCounts,
    new Set(liveStreams.map((s) => s.channelId)),
  );
  const milestones = buildMilestones(monitored, subscribers);

  return (
    <div id="top" className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <LiveHero
        totalMonitored={monitored.length}
        liveStreams={liveStreams}
        settings={settings.dashboard}
      />
      <NameTicker names={monitored.map((s) => s.name)} />
      <main
        id="content"
        className="mx-auto w-full max-w-[1400px] px-3 py-6 sm:px-6 sm:py-10"
      >
        <div className="space-y-4 sm:space-y-7">
          <header className="animate-fade-in-up">
            <div className="space-y-1 border-b border-border/60 pb-3 sm:pb-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary/80">
                Live Dashboard
              </p>
              <h2 className="text-2xl font-extrabold uppercase tracking-tight sm:text-3xl">
                Who&apos;s <span className="text-primary">Live</span>
              </h2>
            </div>
          </header>

          <DashboardShell
            liveStreams={liveStreams}
            monitored={monitored}
            avatars={avatars}
            apiError={apiError}
            initialSidebarHidden={sidebarHidden}
            initialMultiviewEnabled={multiviewEnabled}
            initialWatchIds={requestedWatchIds}
          />

          <TopLiveSection
            entries={topLive}
            avatars={avatars}
            monthLabel={formatMonthLabel()}
          />
          <MilestoneSection entries={milestones} avatars={avatars} />
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
