import type { LiveStream } from "@/types/live-stream";
import { LiveCard } from "@/components/live-card";
import { getLayoutGridClasses } from "@/types/layout";

export function LiveGrid({
  streams,
  selectedVideoIds,
}: {
  streams: LiveStream[];
  selectedVideoIds: string[];
}) {
  return (
    <section aria-label="Live streams" className="min-w-0">
      <div className={`grid gap-3 ${getLayoutGridClasses(streams.length)}`}>
        {streams.map((stream, i) => (
          <LiveCard
            key={stream.channelId}
            stream={stream}
            selectedVideoIds={selectedVideoIds}
            index={i}
          />
        ))}
      </div>
    </section>
  );
}
