import Link from "next/link";
import { LogOut } from "lucide-react";

import {
  addStreamerAction,
  logoutAction,
  saveDashboardSettingsAction,
  saveDiscordSettingsAction,
  sendTestNotificationAction,
} from "@/app/admin/actions";
import { StreamerList } from "@/components/admin/streamer-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireAdmin } from "@/lib/admin-auth";
import { getAppSettings } from "@/lib/settings";
import { getStoredStreamers } from "@/lib/streamers";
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
  const { discord: settings, dashboard } = await getAppSettings();

  return (
    <>
      <header className="border-b border-border/80 bg-background/70">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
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
        className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 sm:px-6"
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

        <div className="grid items-start gap-4 lg:grid-cols-[1fr_380px]">
          <Card>
            <CardHeader>
              <CardTitle>Streamer ({streamers.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <form
                action={addStreamerAction}
                aria-label="Tambah streamer"
                className="grid gap-2 sm:grid-cols-[1fr_1.4fr_auto]"
              >
                <Input
                  name="name"
                  placeholder="Nama streamer"
                  maxLength={60}
                  required
                  aria-label="Nama streamer baru"
                />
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

              {streamers.length === 0 && !loadError ? (
                <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                  Belum ada streamer. Tambahkan channel pertama lewat form di
                  atas.
                </p>
              ) : (
                <StreamerList streamers={streamers} />
              )}
            </CardContent>
          </Card>

          <div className="space-y-4 lg:sticky lg:top-4">
            <Card>
              <CardHeader>
                <CardTitle>Notifikasi Discord</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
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
                  <div className="space-y-1.5">
                    <label htmlFor="username" className="text-xs font-semibold text-muted-foreground">
                      Username bot
                    </label>
                    <Input id="username" name="username" defaultValue={settings.username} maxLength={80} required />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="message" className="text-xs font-semibold text-muted-foreground">
                      Pesan notifikasi
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      defaultValue={settings.message}
                      maxLength={500}
                      rows={2}
                      required
                      className="flex w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Placeholder: {"{streamer}"} dan {"{title}"}. Mendukung **tebal** ala Discord.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="footer" className="text-xs font-semibold text-muted-foreground">
                      Footer embed
                    </label>
                    <textarea
                      id="footer"
                      name="footer"
                      defaultValue={settings.footer}
                      maxLength={300}
                      rows={3}
                      className="flex w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                    <p className="text-[11px] text-muted-foreground">
                      Waktu live selalu tampil di atas footer.
                    </p>
                  </div>
                  <div className="grid grid-cols-[auto_1fr] items-end gap-3">
                    <div className="space-y-1.5">
                      <label htmlFor="embedColor" className="text-xs font-semibold text-muted-foreground">
                        Warna embed
                      </label>
                      <input
                        id="embedColor"
                        name="embedColor"
                        type="color"
                        defaultValue={settings.embedColor.toLowerCase()}
                        className="h-10 w-16 cursor-pointer rounded-md border border-border bg-card p-1"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="dashboardUrl" className="text-xs font-semibold text-muted-foreground">
                        URL tombol &quot;Open Dashboard&quot;
                      </label>
                      <Input id="dashboardUrl" name="dashboardUrl" type="url" defaultValue={settings.dashboardUrl} required />
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    URL webhook Discord bersifat rahasia dan tetap diatur lewat env DISCORD_WEBHOOK_URL.
                  </p>
                  <Button type="submit" className="w-full">
                    Simpan pengaturan
                  </Button>
                </form>

                <form action={sendTestNotificationAction} className="space-y-1.5 border-t border-border pt-4">
                  <Button type="submit" variant="secondary" className="w-full">
                    Kirim notifikasi tes
                  </Button>
                  <p className="text-[11px] text-muted-foreground">
                    Memakai pengaturan yang sudah tersimpan (simpan dulu). Pesan tes ditandai [TEST] dan tidak mention @everyone.
                  </p>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Tampilan Dashboard</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={saveDashboardSettingsAction} className="space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="heroTitle" className="text-xs font-semibold text-muted-foreground">
                      Judul hero
                    </label>
                    <Input id="heroTitle" name="heroTitle" defaultValue={dashboard.heroTitle} maxLength={60} required />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="heroHighlight" className="text-xs font-semibold text-muted-foreground">
                      Kata berwarna emas (harus ada di judul)
                    </label>
                    <Input id="heroHighlight" name="heroHighlight" defaultValue={dashboard.heroHighlight} maxLength={60} />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="heroDescription" className="text-xs font-semibold text-muted-foreground">
                      Deskripsi hero
                    </label>
                    <textarea
                      id="heroDescription"
                      name="heroDescription"
                      defaultValue={dashboard.heroDescription}
                      maxLength={240}
                      rows={3}
                      className="flex w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground focus-visible:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="showRoster"
                      defaultChecked={dashboard.showRoster}
                      className="h-4 w-4 accent-[#EAB308]"
                    />
                    Tampilkan daftar streamer (roster) secara bawaan
                  </label>
                  <Button type="submit" className="w-full">
                    Simpan tampilan
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </>
  );
}
