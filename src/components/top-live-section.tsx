import { ChannelAvatar } from "@/components/channel-avatar";
import { LiveDot } from "@/components/ui/badge";
import type { TopLiveEntry } from "@/types/stats";

export function TopLiveSection({
  entries,
  avatars,
  monthLabel,
}: {
  entries: TopLiveEntry[];
  avatars: Record<string, string>;
  monthLabel: string;
}) {
  return (
    <section
      id="top-live"
      aria-labelledby="top-live-title"
      className="scroll-mt-20 space-y-4"
    >
      <header className="space-y-1 border-b border-border/60 pb-3 sm:pb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary/80">
          Paling Aktif
        </p>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2
            id="top-live-title"
            className="text-2xl font-extrabold uppercase tracking-tight sm:text-3xl"
          >
            Top 10 <span className="text-primary">Live</span> Bulan Ini
          </h2>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            {monthLabel}
          </span>
        </div>
      </header>

      {entries.length === 0 ? (
        <p className="border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Belum ada data live bulan ini.
        </p>
      ) : (
        <ol className="grid gap-2 sm:grid-cols-2">
          {entries.map((entry, index) => (
            <li
              key={entry.channelId}
              className="flex items-center gap-4 border border-border bg-card px-4 py-3"
            >
              <span
                className={`w-8 shrink-0 text-center font-mono text-2xl font-bold tabular-nums ${
                  index < 3 ? "text-primary" : "text-muted-foreground"
                }`}
                aria-label={`Peringkat ${index + 1}`}
              >
                {index + 1}
              </span>
              <ChannelAvatar
                name={entry.name}
                url={avatars[entry.channelId]}
                size={44}
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold uppercase">
                  {entry.name}
                </div>
                <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  {entry.count}× live
                </div>
              </div>
              {entry.isLive ? (
                <span className="flex items-center gap-1.5 border border-danger/40 bg-danger/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.18em] text-danger">
                  <LiveDot className="h-1.5 w-1.5" />
                  Live
                </span>
              ) : null}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
