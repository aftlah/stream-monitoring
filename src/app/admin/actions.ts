"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  checkIsAdmin,
  clearSessionCookies,
  requireAdmin,
  setSessionCookies,
} from "@/lib/admin-auth";
import { sendLiveNotification } from "@/lib/discord";
import { getDiscordSettings } from "@/lib/settings";
import { createAuthClient, createUserClient } from "@/lib/supabase";

export type LoginState = { error: string | null };

const CHANNEL_ID_PATTERN = /^UC[A-Za-z0-9_-]{22}$/;
const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

function field(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function finish(type: "ok" | "error", message: string): never {
  revalidatePath("/");
  revalidatePath("/admin");
  redirect(`/admin?${type}=${encodeURIComponent(message)}`);
}

export async function loginAction(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = field(formData, "email");
  const password = field(formData, "password");
  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }

  const { data, error } = await createAuthClient().auth.signInWithPassword({
    email,
    password,
  });
  if (error || !data.session) {
    return { error: "Email atau password salah." };
  }

  const isAdmin = await checkIsAdmin(createUserClient(data.session.access_token));
  if (!isAdmin) {
    return { error: "Akun ini tidak terdaftar sebagai admin." };
  }

  await setSessionCookies(data.session);
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookies();
  redirect("/admin/login");
}

export async function addStreamerAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const name = field(formData, "name");
  const channelId = field(formData, "channelId");

  if (name.length === 0 || name.length > 60) {
    finish("error", "Nama wajib diisi (maksimal 60 karakter).");
  }
  if (!CHANNEL_ID_PATTERN.test(channelId)) {
    finish("error", "Channel ID tidak valid. Formatnya UC diikuti 22 karakter.");
  }

  const { error } = await supabase
    .from("monitor_streamers")
    .insert({ channel_id: channelId, name });
  if (error) {
    finish(
      "error",
      error.code === "23505"
        ? "Channel ID sudah terdaftar."
        : `Gagal menambah streamer: ${error.message}`,
    );
  }
  finish("ok", `${name} ditambahkan.`);
}

export async function updateStreamerAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const name = field(formData, "name");
  const channelId = field(formData, "channelId");

  if (name.length === 0 || name.length > 60) {
    finish("error", "Nama wajib diisi (maksimal 60 karakter).");
  }

  const { error } = await supabase
    .from("monitor_streamers")
    .update({ name })
    .eq("channel_id", channelId);
  if (error) finish("error", `Gagal menyimpan: ${error.message}`);
  finish("ok", `${name} diperbarui.`);
}

export async function deleteStreamerAction(formData: FormData): Promise<void> {
  const { supabase } = await requireAdmin();
  const channelId = field(formData, "channelId");
  const name = field(formData, "name");

  const { error } = await supabase
    .from("monitor_streamers")
    .delete()
    .eq("channel_id", channelId);
  if (error) finish("error", `Gagal menghapus: ${error.message}`);
  finish("ok", `${name || channelId} dihapus.`);
}

export async function saveDiscordSettingsAction(
  formData: FormData,
): Promise<void> {
  const { supabase } = await requireAdmin();
  const username = field(formData, "username");
  const dashboardUrl = field(formData, "dashboardUrl");
  const message = field(formData, "message");
  const footer = field(formData, "footer");
  const embedColor = field(formData, "embedColor");

  if (username.length === 0 || username.length > 80) {
    finish("error", "Username bot wajib diisi (maksimal 80 karakter).");
  }
  let parsed: URL | null = null;
  try {
    parsed = new URL(dashboardUrl);
  } catch {
    parsed = null;
  }
  if (!parsed || (parsed.protocol !== "https:" && parsed.protocol !== "http:")) {
    finish("error", "URL dashboard harus diawali http:// atau https://.");
  }
  if (message.length === 0 || message.length > 500) {
    finish("error", "Pesan notifikasi wajib diisi (maksimal 500 karakter).");
  }
  if (footer.length > 300) {
    finish("error", "Footer maksimal 300 karakter.");
  }
  if (!HEX_COLOR_PATTERN.test(embedColor)) {
    finish("error", "Warna embed harus berformat #RRGGBB.");
  }

  const { error } = await supabase.from("monitor_settings").upsert({
    id: 1,
    discord_enabled: formData.get("enabled") === "on",
    discord_mention_everyone: formData.get("mentionEveryone") === "on",
    discord_username: username,
    dashboard_url: dashboardUrl,
    discord_message: message,
    discord_footer: footer,
    discord_embed_color: embedColor.toUpperCase(),
    updated_at: new Date().toISOString(),
  });
  if (error) finish("error", `Gagal menyimpan pengaturan: ${error.message}`);
  finish("ok", "Pengaturan Discord disimpan.");
}

export async function saveDashboardSettingsAction(
  formData: FormData,
): Promise<void> {
  const { supabase } = await requireAdmin();
  const heroTitle = field(formData, "heroTitle");
  const heroHighlight = field(formData, "heroHighlight");
  const heroDescription = field(formData, "heroDescription");

  if (heroTitle.length === 0 || heroTitle.length > 60) {
    finish("error", "Judul hero wajib diisi (maksimal 60 karakter).");
  }
  if (heroHighlight.length > 0 && !heroTitle.includes(heroHighlight)) {
    finish("error", "Kata sorot harus ada di dalam judul hero.");
  }
  if (heroDescription.length > 240) {
    finish("error", "Deskripsi hero maksimal 240 karakter.");
  }

  const { error } = await supabase.from("monitor_settings").upsert({
    id: 1,
    hero_title: heroTitle,
    hero_highlight: heroHighlight,
    hero_description: heroDescription,
    show_roster: formData.get("showRoster") === "on",
    updated_at: new Date().toISOString(),
  });
  if (error) finish("error", `Gagal menyimpan tampilan: ${error.message}`);
  finish("ok", "Tampilan dashboard disimpan.");
}

/** Sends a sample notification using the saved settings (never pings @everyone). */
export async function sendTestNotificationAction(): Promise<void> {
  await requireAdmin();
  const settings = await getDiscordSettings();

  try {
    await sendLiveNotification(
      {
        channelId: "test",
        streamerName: "Nama Streamer",
        videoId: "dQw4w9WgXcQ",
        title: "Contoh judul live stream",
        thumbnailUrl: "https://i.ytimg.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
        startedAt: new Date().toISOString(),
      },
      settings,
      { test: true },
    );
  } catch (err) {
    finish(
      "error",
      err instanceof Error ? err.message : "Gagal mengirim notifikasi tes.",
    );
  }
  finish("ok", "Notifikasi tes terkirim ke Discord.");
}
