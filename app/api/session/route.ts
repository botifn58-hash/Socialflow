import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/security";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ authenticated: false, accounts: [] });
  return NextResponse.json({ authenticated: true, accounts: [] });
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("socialhub_session", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
  return response;
}
