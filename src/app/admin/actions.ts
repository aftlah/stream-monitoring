"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  checkIsAdmin,
  clearSessionCookies,
  requireAdmin,
  setSessionCookies,
} from "@/lib/admin-auth";
import { getSeedStreamers } from "@/lib/streamers";
import { createAuthClient, createUserClient } from "@/lib/supabase";

export type LoginState = { error: string | null };

const CHANNEL_ID_PATTERN = /^UC[A-Za-z0-9_-]{22}$/;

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

export async function importSeedAction(): Promise<void> {
  const { supabase } = await requireAdmin();
  const base = Date.now();
  // Spaced timestamps keep the original streamers.json order.
  const rows = getSeedStreamers().map((s, i) => ({
    channel_id: s.channelId,
    name: s.name,
    created_at: new Date(base + i).toISOString(),
  }));

  const { error } = await supabase
    .from("monitor_streamers")
    .upsert(rows, { onConflict: "channel_id", ignoreDuplicates: true });
  if (error) finish("error", `Import gagal: ${error.message}`);
  finish("ok", `${rows.length} streamer diimpor dari streamers.json.`);
}

export async function saveDiscordSettingsAction(
  formData: FormData,
): Promise<void> {
  const { supabase } = await requireAdmin();
  const username = field(formData, "username");
  const dashboardUrl = field(formData, "dashboardUrl");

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

  const { error } = await supabase.from("monitor_settings").upsert({
    id: 1,
    discord_enabled: formData.get("enabled") === "on",
    discord_mention_everyone: formData.get("mentionEveryone") === "on",
    discord_username: username,
    dashboard_url: dashboardUrl,
    updated_at: new Date().toISOString(),
  });
  if (error) finish("error", `Gagal menyimpan pengaturan: ${error.message}`);
  finish("ok", "Pengaturan Discord disimpan.");
}
