import { MonitorPlay, Trash2 } from "lucide-react";

import { AUTO_MAX_STREAMS, getLayoutGridClasses } from "@/types/layout";
import type { LiveStream } from "@/types/live-stream";
import { LivePlayer } from "@/components/live-player";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const CLEAR_HREF = "/?mv=0#live";

export function LiveMultiview({
  selectedStreams,
  selectedVideoIds,
}: {
  selectedStreams: LiveStream[];
  selectedVideoIds: string[];
}) {
  const visible = selectedStreams.slice(0, AUTO_MAX_STREAMS);
  const overflow = Math.max(0, selectedStreams.length - visible.length);

  return (
    <section id="multiview" aria-label="Multi-stream viewing" className="space-y-3 animate-fade-in-up">
      {/* Multiview header bar */}
      <Card className="flex flex-wrap items-center justify-between gap-2 border-border/80 bg-card/70 p-2.5 sm:gap-3 sm:p-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <div className="h-5 w-1 rounded-full bg-primary/80 shadow-[0_0_8px_rgba(234,179,8,0.4)] sm:h-6" aria-hidden />
          <MonitorPlay className="h-3.5 w-3.5 text-primary sm:h-4 sm:w-4" aria-hidden />
          <h2 className="text-xs font-bold tracking-[0.14em] text-foreground sm:text-sm">
            MULTI-VIEW
          </h2>
          <Badge variant="default">{selectedStreams.length}</Badge>
          {overflow > 0 ? (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Showing {visible.length} (maximum). The rest are listed below.
            </span>
          ) : null}
        </div>
        <Button asChild variant="secondary" size="sm" className="h-7 px-2.5 text-xs sm:h-9" aria-label="Clear multi-view selection">
          <a href={CLEAR_HREF} target="_self">
            Clear
            <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
          </a>
        </Button>
      </Card>

      {visible.length === 0 ? (
        <Card className="relative overflow-hidden p-6">
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              background: "radial-gradient(ellipse at center, rgba(234,179,8,0.06), transparent 60%)",
            }}
            aria-hidden
          />
          <div className="relative">
            <div className="text-sm font-semibold text-foreground">
              Select streams to start multi-view
            </div>
            <div className="mt-1 text-sm text-muted-foreground">
              Use the Multi-View button on any live card to add it here.
            </div>
          </div>
        </Card>
      ) : (
        <div className={`grid gap-3 ${getLayoutGridClasses(visible.length)}`}>
          {visible.map((stream, index) => (
            <LivePlayer
              key={stream.videoId}
              stream={stream}
              selectedVideoIds={selectedVideoIds}
              loadIndex={index}
            />
          ))}
        </div>
      )}
    </section>
  );
}
