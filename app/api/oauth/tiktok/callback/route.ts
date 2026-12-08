import { NextRequest, NextResponse } from "next/server";
import { appUrl, encryptToken, getSession, oauthError, stateCookieOptions } from "@/lib/auth/security";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const session = await getSession();
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const expectedState = request.cookies.get("tiktok_oauth_state")?.value;
  if (!session) return oauthError("sign_in_with_youtube_first");
  if (!code || !state || !expectedState || state !== expectedState) return oauthError("invalid_oauth_state");
  if (request.nextUrl.searchParams.has("error")) return oauthError("tiktok_authorization_denied");
  try {
    const tokenResponse = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded", "cache-control": "no-cache" },
      body: new URLSearchParams({ client_key: process.env.TIKTOK_CLIENT_KEY!, client_secret: process.env.TIKTOK_CLIENT_SECRET!, code, grant_type: "authorization_code", redirect_uri: appUrl("/api/oauth/tiktok/callback") }), cache: "no-store",
    });
    if (!tokenResponse.ok) return oauthError("tiktok_token_exchange_failed");
    const tokens = await tokenResponse.json() as { access_token: string; refresh_token?: string; expires_in?: number; scope?: string; open_id?: string };
    if (!tokens.open_id) return oauthError("tiktok_identity_unavailable");
    const profileResponse = await fetch("https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name,avatar_url", { headers: { authorization: `Bearer ${tokens.access_token}` }, cache: "no-store" });
    if (!profileResponse.ok) return oauthError("tiktok_profile_unavailable");
    const profileData = await profileResponse.json() as { data?: { user?: { open_id?: string; display_name?: string; avatar_url?: string } } };
    const profile = profileData.data?.user;
    const platformUserId = profile?.open_id ?? tokens.open_id;
    await prisma.socialAccount.upsert({
      where: { userId_platform_platformUserId: { userId: session.userId, platform: "TIKTOK", platformUserId } },
      create: { userId: session.userId, platform: "TIKTOK", platformUserId, accountName: profile?.display_name ?? "TikTok account", avatarUrl: profile?.avatar_url, encryptedAccessToken: encryptToken(tokens.access_token), encryptedRefreshToken: tokens.refresh_token ? encryptToken(tokens.refresh_token) : null, expiresAt: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null, scopes: (tokens.scope ?? "").split(",").filter(Boolean), connectionStatus: "CONNECTED" },
      update: { accountName: profile?.display_name ?? "TikTok account", avatarUrl: profile?.avatar_url, encryptedAccessToken: encryptToken(tokens.access_token), encryptedRefreshToken: tokens.refresh_token ? encryptToken(tokens.refresh_token) : undefined, expiresAt: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null, scopes: (tokens.scope ?? "").split(",").filter(Boolean), connectionStatus: "CONNECTED" },
    });
    const response = NextResponse.redirect(new URL("/?connected=tiktok", process.env.APP_URL!));
    response.cookies.set("tiktok_oauth_state", "", { ...stateCookieOptions, maxAge: 0 });
    return response;
  } catch {
    return oauthError("tiktok_connection_failed");
  }
}
