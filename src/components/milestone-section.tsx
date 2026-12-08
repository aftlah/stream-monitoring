import { ExternalLink } from "lucide-react";

import { ChannelAvatar } from "@/components/channel-avatar";
import { formatNumber, formatTarget } from "@/lib/stats";
import type { MilestoneEntry } from "@/types/stats";

export function MilestoneSection({
  entries,
  avatars,
}: {
  entries: MilestoneEntry[];
  avatars: Record<string, string>;
}) {
  return (
    <section
      id="milestone"
      aria-labelledby="milestone-title"
      className="scroll-mt-20 space-y-4"
    >
      <header className="space-y-1 border-b border-border/60 pb-3 sm:pb-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary/80">
          Dukung Mereka
        </p>
        <h2
          id="milestone-title"
          className="text-2xl font-extrabold uppercase tracking-tight sm:text-3xl"
        >
          Road to <span className="text-primary">Milestone</span>
        </h2>
        <p className="text-sm text-muted-foreground">
          Subscriber menuju target berikutnya.
        </p>
      </header>

      {entries.length === 0 ? (
        <p className="border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
          Belum ada channel yang mendekati milestone.
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {entries.map((entry) => {
            const percent = Math.round(entry.progress * 100);
            const target = formatTarget(entry.target);
            return (
              <li
                key={entry.channelId}
                className="space-y-3 border border-border bg-card p-4"
              >
                <div className="flex items-center gap-3">
                  <ChannelAvatar
                    name={entry.name}
                    url={avatars[entry.channelId]}
                    size={44}
                  />
                  <div className="min-w-0 truncate text-sm font-bold uppercase">
                    {entry.name}
                  </div>
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-2xl font-bold tabular-nums">
                    {formatNumber(entry.subscribers)}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    / {formatNumber(entry.target)}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`Progres ${entry.name} menuju ${target} subscriber`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                  className="h-1.5 w-full bg-muted"
                >
                  <div
                    className="h-full bg-primary shadow-[0_0_10px_rgba(234,179,8,0.45)]"
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                    {formatNumber(entry.remaining)} lagi menuju {target}
                  </span>
                  <a
                    href={`https://www.youtube.com/channel/${entry.channelId}?sub_confirmation=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Subscribe ke ${entry.name} di YouTube`}
                    className="inline-flex items-center gap-1 border border-border-hover px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    Subscribe
                    <ExternalLink className="h-3 w-3" aria-hidden />
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
