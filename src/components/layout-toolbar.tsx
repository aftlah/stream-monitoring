"use client";

import { LayoutGrid, Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";

export function LayoutToolbar({
  sidebarHidden,
  onToggleSidebar,
}: {
  sidebarHidden: boolean;
  onToggleSidebar: () => void;
}) {
  const label = sidebarHidden ? "Show streamer list" : "Hide streamer list";

  return (
    <section
      aria-label="Layout"
      className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-card/40 px-2.5 py-2 sm:px-4 sm:py-2.5"
    >
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-foreground sm:text-sm">
        <LayoutGrid className="h-3.5 w-3.5 text-primary sm:h-4 sm:w-4" aria-hidden />
        Layout
        <span className="font-normal text-muted-foreground">
          · menyesuaikan otomatis
        </span>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={onToggleSidebar}
        aria-label={label}
        aria-pressed={!sidebarHidden}
        className="h-8 gap-2 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        {sidebarHidden ? (
          <Eye className="h-4 w-4 text-primary/70" aria-hidden />
        ) : (
          <EyeOff className="h-4 w-4" aria-hidden />
        )}
        {sidebarHidden ? "Show Streamer List" : "Hide Streamer List"}
      </Button>
    </section>
  );
}
