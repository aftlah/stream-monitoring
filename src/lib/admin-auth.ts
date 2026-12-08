import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";

import { createAuthClient, createUserClient } from "@/lib/supabase";

const ACCESS_COOKIE = "admin_at";
const REFRESH_COOKIE = "admin_rt";
const REFRESH_MAX_AGE = 60 * 60 * 24 * 30;

export type AdminSession = {
  email: string;
  supabase: SupabaseClient;
};

type SessionTokens = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
};

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge,
  };
}

export async function setSessionCookies(session: SessionTokens): Promise<void> {
  const store = await cookies();
  store.set(ACCESS_COOKIE, session.access_token, cookieOptions(session.expires_in));
  store.set(REFRESH_COOKIE, session.refresh_token, cookieOptions(REFRESH_MAX_AGE));
}

export async function clearSessionCookies(): Promise<void> {
  const store = await cookies();
  store.delete({ name: ACCESS_COOKIE, path: "/admin" });
  store.delete({ name: REFRESH_COOKIE, path: "/admin" });
}

export async function getRefreshToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value ?? null;
}

/** True if the user behind this client is listed in the `monitor_admins` table. */
export async function checkIsAdmin(supabase: SupabaseClient): Promise<boolean> {
  const { data, error } = await supabase.rpc("monitor_is_admin");
  return !error && data === true;
}

/**
 * Resolves the current admin session.
 * - "expired": access token missing/invalid but a refresh token exists.
 * - null: not signed in, or signed in but not an admin.
 */
async function resolveSession(): Promise<AdminSession | "expired" | null> {
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value;
  const hasRefresh = store.has(REFRESH_COOKIE);

  if (!accessToken) return hasRefresh ? "expired" : null;

  const { data, error } = await createAuthClient().auth.getUser(accessToken);
  if (error || !data.user?.email) return hasRefresh ? "expired" : null;

  const supabase = createUserClient(accessToken);
  if (!(await checkIsAdmin(supabase))) return null;

  return { email: data.user.email, supabase };
}

/** For pages and server actions: returns the admin session or redirects. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await resolveSession();
  if (session === "expired") redirect("/admin/refresh");
  if (session === null) redirect("/admin/login");
  return session;
}

/** For the login page: true when an admin is already signed in. */
export async function hasAdminSession(): Promise<boolean> {
  const session = await resolveSession();
  return session !== null && session !== "expired";
}
