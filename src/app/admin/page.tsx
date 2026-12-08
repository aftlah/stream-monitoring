import Link from "next/link";
import { LogOut } from "lucide-react";

import {
  addStreamerAction,
  deleteStreamerAction,
  importSeedAction,
  logoutAction,
  saveDiscordSettingsAction,
  updateStreamerAction,
} from "@/app/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-submit-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/lib/admin-auth";
import { getDiscordSettings } from "@/lib/settings";
import { getSeedStreamers, getStoredStreamers } from "@/lib/streamers";
import type { Streamer } from "@/types/streamer";

export const dynamic = "force-dynamic";

function first(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.length > 0 ? v : null;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { email } = await requireAdmin();
  const params = await searchParams;
  const okMessage = first(params.ok);
  const errorMessage = first(params.error);

  let streamers: Streamer[] = [];
  let loadError: string | null = null;
  try {
    streamers = await getStoredStreamers();
  } catch (err) {
    loadError = err instanceof Error ? err.message : "Gagal memuat streamer.";
  }
  const settings = await getDiscordSettings();
  const seedCount = getSeedStreamers().length;

  return (
    <>
      <header className="border-b border-border/80 bg-background/70">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary/80">
              RAGE Live Monitor
            </p>
            <h1 className="text-lg font-extrabold uppercase tracking-tight">Admin</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">{email}</span>
            <Link
              href="/"
              className="text-xs font-semibold text-muted-foreground transition-colors hover:text-primary"
            >
              Lihat dashboard
            </Link>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" size="sm" aria-label="Keluar">
                <LogOut className="h-4 w-4" aria-hidden />
                Keluar
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main
        id="content"
        className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6"
      >
        {okMessage ? (
          <p
            role="status"
            className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-2.5 text-sm text-primary"
          >
            {okMessage}
          </p>
        ) : null}
        {errorMessage || loadError ? (
          <p
            role="alert"
            className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-2.5 text-sm text-danger"
          >
            {errorMessage ?? loadError}
          </p>
        ) : null}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3">
            <CardTitle>Streamer ({streamers.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {streamers.length === 0 && !loadError ? (
              <div className="space-y-3 rounded-lg border border-dashed border-border p-4">
                <p className="text-sm text-muted-foreground">
                  Belum ada streamer di database. Dashboard saat ini memakai
                  data/streamers.json sebagai cadangan. Impor {seedCount} streamer
                  dari file itu untuk mulai mengelolanya di sini.
                </p>
                <form action={importSeedAction}>
                  <Button type="submit" size="sm">
                    Impor dari streamers.json
                  </Button>
                </form>
              </div>
            ) : null}

            <form
              action={addStreamerAction}
              aria-label="Tambah streamer"
              className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]"
            >
              <Input name="name" placeholder="Nama streamer" maxLength={60} required aria-label="Nama streamer baru" />
              <Input
                name="channelId"
                placeholder="Channel ID (UC...)"
                pattern="UC[A-Za-z0-9_\-]{22}"
                title="UC diikuti 22 karakter"
                required
                aria-label="Channel ID streamer baru"
              />
              <Button type="submit">Tambah</Button>
            </form>

            <ul className="divide-y divide-border rounded-lg border border-border">
              {streamers.map((s) => (
                <li key={s.channelId} className="flex flex-wrap items-center gap-2 p-2.5">
                  <form
                    action={updateStreamerAction}
                    className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
                  >
                    <input type="hidden" name="channelId" value={s.channelId} />
                    <Input
                      name="name"
                      defaultValue={s.name}
                      maxLength={60}
                      required
                      aria-label={`Nama untuk ${s.name}`}
                      className="h-9 w-44"
                    />
                    <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
                      {s.channelId}
                    </span>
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifikasi Discord</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={saveDiscordSettingsAction} className="space-y-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="enabled"
                  defaultChecked={settings.enabled}
                  className="h-4 w-4 accent-[#EAB308]"
                />
                Kirim notifikasi saat streamer live
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  name="mentionEveryone"
                  defaultChecked={settings.mentionEveryone}
                  className="h-4 w-4 accent-[#EAB308]"
                />
                Mention @everyone
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="username" className="text-xs font-semibold text-muted-foreground">
                    Username bot
                  </label>
                  <Input
                    id="username"
                    name="username"
                    defaultValue={settings.username}
                    maxLength={80}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="dashboardUrl" className="text-xs font-semibold text-muted-foreground">
                    URL dashboard (tombol &quot;Open Dashboard&quot;)
                  </label>
                  <Input
                    id="dashboardUrl"
                    name="dashboardUrl"
                    type="url"
                    defaultValue={settings.dashboardUrl}
                    required
                  />
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                URL webhook Discord bersifat rahasia dan tetap diatur lewat env
                DISCORD_WEBHOOK_URL.
              </p>
              <Button type="submit">Simpan pengaturan</Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </>
  );
}
