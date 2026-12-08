"use client";

import { useId, useRef } from "react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

/**
 * Trash button that opens an in-app confirmation dialog. Place it inside the
 * <form> that performs the deletion: the dialog's "Hapus" button submits it.
 */
export function ConfirmDeleteButton({ label }: { label: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        aria-label={`Hapus ${label}`}
        onClick={() => dialogRef.current?.showModal()}
      >
        <Trash2 className="h-4 w-4 text-danger" aria-hidden />
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClick={(event) => {
          // A click on the backdrop targets the <dialog> element itself.
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto w-[min(92vw,380px)] rounded-xl border border-border bg-card p-0 text-foreground shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop:bg-black/70"
      >
        <div className="space-y-4 p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-danger/40 bg-danger/10">
              <Trash2 className="h-4 w-4 text-danger" aria-hidden />
            </span>
            <div className="min-w-0 space-y-1">
              <h2 id={titleId} className="text-sm font-bold">
                Hapus streamer?
              </h2>
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{label}</span>{" "}
                akan dihapus dari daftar monitor dan tidak lagi dipantau.
              </p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              autoFocus
              onClick={() => dialogRef.current?.close()}
            >
              Batal
            </Button>
            <Button type="submit" variant="destructive" size="sm">
              Hapus
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}
