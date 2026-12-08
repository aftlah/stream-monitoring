import { ArrowRight } from "lucide-react";

import type { LiveStream } from "@/types/live-stream";
import type { DashboardSettings } from "@/types/settings";

function HighlightedTitle({
  title,
  highlight,
}: {
  title: string;
  highlight: string;
}) {
  const index = highlight ? title.indexOf(highlight) : -1;
  if (index === -1) return <>{title}</>;
  return (
    <>
      {title.slice(0, index)}
      <span className="text-primary">{highlight}</span>
      {title.slice(index + highlight.length)}
    </>
  );
}

export function LiveHero({
  totalMonitored,
  liveStreams,
  settings,
}: {
  totalMonitored: number;
  liveStreams: LiveStream[];
  settings: DashboardSettings;
}) {
  const totalLive = liveStreams.length;
  const preview = liveStreams.slice(0, 3);

  return (
    <section
      aria-labelledby="hero-title"
      className="relative overflow-hidden border-b border-border/70"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_75%_40%,rgba(234,179,8,0.10),transparent_65%),linear-gradient(180deg,rgba(15,15,15,0.4),rgba(8,8,8,0.95))]"
        aria-hidden
      />
      <div className="relative mx-auto grid w-full max-w-[1400px] gap-8 px-3 py-10 sm:px-6 sm:py-16 lg:grid-cols-[1fr_340px] lg:items-end">
        <div className="space-y-5 animate-fade-in-up">
          <p className="inline-block bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-background">
            Live Multiview · Command Center
          </p>
          <h1
            id="hero-title"
            className="text-4xl font-extrabold uppercase leading-none tracking-tight sm:text-6xl"
          >
            <HighlightedTitle
              title={settings.heroTitle}
              highlight={settings.heroHighlight}
            />
          </h1>

          <dl className="flex items-end gap-6 sm:gap-8">
            <div>
              <dd className="font-mono text-2xl font-bold tabular-nums sm:text-3xl">
                {totalMonitored}
              </dd>
              <dt className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Anggota
              </dt>
            </div>
            <div>
              <dd className="font-mono text-2xl font-bold tabular-nums text-primary sm:text-3xl">
                {totalLive}
              </dd>
              <dt className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Live sekarang
              </dt>
            </div>
          </dl>

          {settings.heroDescription ? (
            <p className="max-w-lg text-sm text-muted-foreground sm:text-base">
              {settings.heroDescription}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <a
              href="#live"
              aria-label="Buka multiview"
              className="bg-primary px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-background transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Buka Multiview
            </a>
            <a
              href="#roster"
              aria-label="Jelajahi roster"
              className="border border-border-hover px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-foreground transition-colors hover:border-primary/60 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              Jelajahi Roster
            </a>
          </div>
        </div>

        <aside
          aria-label="Sedang live"
          className="border border-border bg-card/90 animate-fade-in-up delay-200"
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em]">
            <span className="flex items-center gap-2">
              <span className="inline-block h-1.5 w-1.5 bg-danger" aria-hidden />
              Sedang Live
            </span>
            <span className="text-muted-foreground">{totalLive} channel</span>
          </div>
          {preview.length === 0 ? (
            <p className="px-4 py-5 text-xs text-muted-foreground">
              Belum ada channel yang live.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {preview.map((s) => (
                <li key={s.videoId} className="min-w-0 px-4 py-3">
                  <div className="truncate text-sm font-bold uppercase">
                    {s.streamerName}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {s.title}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <a
            href="#live"
            aria-label="Lihat semua di multiview"
            className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Lihat semua di multiview
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </a>
        </aside>
      </div>
    </section>
  );
}
