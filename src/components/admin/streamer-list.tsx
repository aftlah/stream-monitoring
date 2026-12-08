"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";

import {
  deleteStreamerAction,
  updateStreamerAction,
} from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-submit-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Streamer } from "@/types/streamer";

export function StreamerList({ streamers }: { streamers: Streamer[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return streamers;
    return streamers.filter(
      (s) =>
        s.name.toLowerCase().includes(q) || s.channelId.toLowerCase().includes(q),
    );
  }, [query, streamers]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama atau channel ID..."
          aria-label="Cari streamer"
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Tidak ada streamer yang cocok.
        </p>
      ) : (
        <ul className="grid max-h-[62vh] gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {filtered.map((s) => (
            <li
              key={s.channelId}
              className="flex items-center gap-2 rounded-lg border border-border bg-background/40 p-2"
            >
              <form
                action={updateStreamerAction}
                className="flex min-w-0 flex-1 items-center gap-2"
              >
                <input type="hidden" name="channelId" value={s.channelId} />
                <div className="min-w-0 flex-1">
                  <Input
                    name="name"
                    defaultValue={s.name}
                    maxLength={60}
                    required
                    aria-label={`Nama untuk ${s.name}`}
                    className="h-8 px-2 text-sm"
                  />
                  <p
                    className="mt-1 truncate font-mono text-[10px] text-muted-foreground"
                    title={s.channelId}
                  >
                    {s.channelId}
                  </p>
                </div>
                <Button type="submit" variant="secondary" size="sm">
                  Simpan
                </Button>
              </form>
              <form action={deleteStreamerAction}>
                <input type="hidden" name="channelId" value={s.channelId} />
                <input type="hidden" name="name" value={s.name} />
                <ConfirmDeleteButton label={s.name} />
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
