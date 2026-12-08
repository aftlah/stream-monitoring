import { NextResponse } from "next/server";

import {
  clearSessionCookies,
  getRefreshToken,
  setSessionCookies,
} from "@/lib/admin-auth";
import { createAuthClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/** Exchanges the refresh token for a new access token, then returns to /admin. */
export async function GET(request: Request) {
  const refreshToken = await getRefreshToken();
  if (refreshToken) {
    const { data, error } = await createAuthClient().auth.refreshSession({
      refresh_token: refreshToken,
    });
    if (!error && data.session) {
      await setSessionCookies(data.session);
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  await clearSessionCookies();
  return NextResponse.redirect(new URL("/admin/login", request.url));
}
