import { NextResponse } from "next/server";
import { appUrl, getSession, oauthError, randomState, stateCookieOptions } from "@/lib/auth/security";

export const runtime = "nodejs";

export async function GET() {
  const session = await getSession();
  if (!session) return oauthError("sign_in_with_youtube_first");
  const clientKey = process.env.TIKTOK_CLIENT_KEY;
  if (!clientKey || !process.env.TIKTOK_CLIENT_SECRET || !process.env.TOKEN_ENCRYPTION_KEY) return oauthError("tiktok_not_configured");
  const state = randomState();
  const params = new URLSearchParams({ client_key: clientKey, response_type: "code", scope: "user.info.basic,video.publish", redirect_uri: appUrl("/api/oauth/tiktok/callback"), state });
  const response = NextResponse.redirect(`https://www.tiktok.com/v2/auth/authorize/?${params}`);
  response.cookies.set("tiktok_oauth_state", state, stateCookieOptions);
  return response;
}
