import { AppHeader } from "@/components/app-header";
import { AppFooter } from "@/components/app-footer";
import { DashboardShell } from "@/components/dashboard-shell";
import { EmptyState } from "@/components/empty-state";
import { LiveHero } from "@/components/live-hero";
import { NameTicker } from "@/components/name-ticker";
import { getMonitoredStreamers } from "@/lib/streamers";
import { getLiveStreamsForStreamers } from "@/lib/youtube";
import { parseLayoutOption } from "@/types/layout";
import type { LiveStream } from "@/types/live-stream";

export const revalidate = 60;

export default async function Home({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const layout = parseLayoutOption(
    typeof resolvedSearchParams?.layout === "string"
      ? resolvedSearchParams.layout
      : undefined,
  );

  const multiviewEnabled = resolvedSearchParams?.mv !== "0";
  const sidebarHidden = resolvedSearchParams?.sb === "0";

  const watchParam = resolvedSearchParams?.watch;
  const requestedWatchIds = Array.isArray(watchParam)
    ? watchParam
    : typeof watchParam === "string" && watchParam.length > 0
      ? [watchParam]
      : [];

  const monitored = await getMonitoredStreamers();

  if (monitored.length === 0) {
    return (
      <div id="top" className="min-h-screen bg-background text-foreground">
        <AppHeader />
        <main
          id="content"
          className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6"
        >
          <div className="space-y-6">
            <EmptyState
              title="No monitored channels configured"
              description="Add channel entries to /data/streamers.json (name + channelId) to start monitoring."
            />
          </div>
        </main>
        <AppFooter />
      </div>
    );
  }

  let liveStreams: LiveStream[] = [];
  let apiError: string | null = null;

  try {
    liveStreams = await getLiveStreamsForStreamers(monitored);
  } catch (err) {
    apiError = err instanceof Error ? err.message : "Unknown YouTube API error.";
  }

  return (
    <div id="top" className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <LiveHero totalMonitored={monitored.length} liveStreams={liveStreams} />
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
            apiError={apiError}
            initialLayout={layout}
            initialSidebarHidden={sidebarHidden}
            initialMultiviewEnabled={multiviewEnabled}
            initialWatchIds={requestedWatchIds}
          />
        </div>
      </main>
      <AppFooter />
    </div>
  );
}
