import { NextResponse } from "next/server";
import { appUrl, oauthError, randomState, stateCookieOptions } from "@/lib/auth/security";

export const runtime = "nodejs";

export async function GET() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || !process.env.GOOGLE_CLIENT_SECRET || !process.env.TOKEN_ENCRYPTION_KEY || !process.env.SESSION_SECRET) return oauthError("google_not_configured");
  const state = randomState();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: appUrl("/api/oauth/youtube/callback"),
    response_type: "code",
    scope: ["openid", "email", "profile", "https://www.googleapis.com/auth/youtube.readonly", "https://www.googleapis.com/auth/youtube.upload"].join(" "),
    access_type: "offline", prompt: "consent", include_granted_scopes: "true", state,
  });
  const response = NextResponse.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  response.cookies.set("youtube_oauth_state", state, stateCookieOptions);
  return response;
}
