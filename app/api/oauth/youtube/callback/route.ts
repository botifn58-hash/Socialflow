import { NextRequest, NextResponse } from "next/server";
import { appUrl, encryptToken, oauthError, setSession, stateCookieOptions } from "@/lib/auth/security";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const expectedState = request.cookies.get("youtube_oauth_state")?.value;
  if (!code || !state || !expectedState || state !== expectedState) return oauthError("invalid_oauth_state");
  if (request.nextUrl.searchParams.has("error")) return oauthError("google_authorization_denied");
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: appUrl("/api/oauth/youtube/callback"), grant_type: "authorization_code" }),
      cache: "no-store",
    });
    if (!tokenResponse.ok) return oauthError("google_token_exchange_failed");
    const tokens = await tokenResponse.json() as { access_token: string; refresh_token?: string; expires_in?: number; scope?: string };
    const identityResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", { headers: { authorization: `Bearer ${tokens.access_token}` }, cache: "no-store" });
    if (!identityResponse.ok) return oauthError("google_profile_unavailable");
    const identity = await identityResponse.json() as { email?: string; name?: string; picture?: string; id?: string };
    if (!identity.email || !identity.id) return oauthError("google_email_unavailable");
    const user = await prisma.user.upsert({ where: { email: identity.email }, create: { email: identity.email, name: identity.name }, update: { name: identity.name ?? undefined } });
    const channelResponse = await fetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", { headers: { authorization: `Bearer ${tokens.access_token}` }, cache: "no-store" });
    if (!channelResponse.ok) return oauthError("youtube_channel_unavailable");
    const channelData = await channelResponse.json() as { items?: Array<{ id: string; snippet?: { title?: string; thumbnails?: { default?: { url?: string } } } }> };
    const channel = channelData.items?.[0];
    if (!channel) return oauthError("youtube_channel_not_found");
    const scopes = (tokens.scope ?? "").split(" ").filter(Boolean);
    await prisma.socialAccount.upsert({
      where: { userId_platform_platformUserId: { userId: user.id, platform: "YOUTUBE", platformUserId: channel.id } },
      create: { userId: user.id, platform: "YOUTUBE", platformUserId: channel.id, accountName: channel.snippet?.title ?? identity.name ?? "YouTube channel", avatarUrl: channel.snippet?.thumbnails?.default?.url ?? identity.picture, encryptedAccessToken: encryptToken(tokens.access_token), encryptedRefreshToken: tokens.refresh_token ? encryptToken(tokens.refresh_token) : null, expiresAt: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null, scopes, connectionStatus: "CONNECTED" },
      update: { accountName: channel.snippet?.title ?? identity.name ?? "YouTube channel", avatarUrl: channel.snippet?.thumbnails?.default?.url ?? identity.picture, encryptedAccessToken: encryptToken(tokens.access_token), encryptedRefreshToken: tokens.refresh_token ? encryptToken(tokens.refresh_token) : undefined, expiresAt: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null, scopes, connectionStatus: "CONNECTED" },
    });
    const response = NextResponse.redirect(new URL("/?connected=youtube", process.env.APP_URL!));
    response.cookies.set("youtube_oauth_state", "", { ...stateCookieOptions, maxAge: 0 });
    setSession(response, user.id, identity.email);
    return response;
  } catch {
    return oauthError("youtube_connection_failed");
  }
}
