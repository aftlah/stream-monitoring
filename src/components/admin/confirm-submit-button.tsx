"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

/** Submit button that asks for confirmation before the surrounding form posts. */
export function ConfirmDeleteButton({ label }: { label: string }) {
  return (
    <Button
      type="submit"
      variant="outline"
      size="icon"
      aria-label={`Hapus ${label}`}
      onClick={(event) => {
        if (!window.confirm(`Hapus ${label} dari daftar monitor?`)) {
          event.preventDefault();
        }
      }}
    >
      <Trash2 className="h-4 w-4 text-danger" aria-hidden />
    </Button>
  );
}
