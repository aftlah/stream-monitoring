"use client";

import { useMemo, useState } from "react";

import type { LiveStream } from "@/types/live-stream";
import type { Streamer } from "@/types/streamer";
import { ChannelAvatar } from "@/components/channel-avatar";
import { SearchStreamer } from "@/components/search-streamer";
import { LiveDot } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type RosterTab = "live" | "offline";

type RosterEntry = {
  channelId: string;
  name: string;
  isLive: boolean;
};

function RosterRow({
  entry,
  avatarUrl,
}: {
  entry: RosterEntry;
  avatarUrl?: string;
}) {
  const content = (
    <>
      <ChannelAvatar name={entry.name} url={avatarUrl} />
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-foreground">
          {entry.name}
        </div>
        {entry.isLive ? (
          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-danger">
            <LiveDot className="h-1.5 w-1.5" />
            Live
          </div>
        ) : (
          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Offline
          </div>
        )}
      </div>
    </>
  );

  const rowClass = "flex items-center gap-3 px-3 py-2.5";

  if (entry.isLive) {
    return (
      <a
        href={`#stream-${entry.channelId}`}
        target="_self"
        aria-label={`Lihat stream ${entry.name}`}
        className={cn(
          rowClass,
          "transition-colors hover:bg-primary/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
        )}
      >
        {content}
      </a>
    );
  }
  return <div className={cn(rowClass, "opacity-80")}>{content}</div>;
}

export function LiveSidebar({
  streams,
  monitored,
  avatars,
  multiviewCount,
}: {
  streams: LiveStream[];
  monitored: Streamer[];
  avatars: Record<string, string>;
  multiviewCount: number;
}) {
  const [query, setQuery] = useState("");

  const entries = useMemo<RosterEntry[]>(() => {
    const liveIds = new Set(streams.map((s) => s.channelId));
    return monitored.map((s) => ({
      channelId: s.channelId,
      name: s.name,
      isLive: liveIds.has(s.channelId),
    }));
  }, [monitored, streams]);

  const liveCount = useMemo(
    () => entries.filter((e) => e.isLive).length,
    [entries],
  );
  const offlineCount = entries.length - liveCount;

  const [tab, setTab] = useState<RosterTab>(liveCount > 0 ? "live" : "offline");

  const visible = useMemo(() => {
    const q = query.toLowerCase().trim();
    return entries.filter(
      (e) =>
        e.isLive === (tab === "live") &&
        (q.length === 0 || e.name.toLowerCase().includes(q)),
    );
  }, [entries, query, tab]);

  const tabs: { id: RosterTab; label: string; count: number }[] = [
    { id: "live", label: "Live", count: liveCount },
    { id: "offline", label: "Offline", count: offlineCount },
  ];

  return (
    <aside
      aria-labelledby="sidebar-title"
      className="animate-fade-in-up border border-border bg-card lg:sticky lg:top-4"
    >
      <div className="space-y-3 p-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2
            id="sidebar-title"
            className="text-xl font-extrabold uppercase tracking-tight"
          >
            Roster
          </h2>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            {entries.length} anggota
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Filter roster"
          className="grid grid-cols-2 border border-border"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                "px-3 py-2 text-[11px] font-bold uppercase tracking-[0.18em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
                tab === t.id
                  ? "bg-primary text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        <SearchStreamer value={query} onChange={setQuery} />
      </div>

      <div
        role="tabpanel"
        className="scroll-fade max-h-[60vh] overflow-y-auto border-t border-border lg:max-h-[calc(100vh-18rem)]"
      >
        {visible.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">
            {query.length > 0
              ? `Tidak ada hasil untuk “${query}”.`
              : tab === "live"
                ? "Belum ada yang live."
                : "Semua anggota sedang live."}
          </p>
        ) : (
          <ul>
            {visible.map((entry) => (
              <li key={entry.channelId}>
                <RosterRow entry={entry} avatarUrl={avatars[entry.channelId]} />
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="border-t border-border px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
        {multiviewCount} stream di multiview
      </div>
    </aside>
  );
}
