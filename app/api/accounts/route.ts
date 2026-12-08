import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/security";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Bitte zuerst über YouTube/Google anmelden." }, { status: 401 });
  const accounts = await prisma.socialAccount.findMany({
    where: { userId: session.userId },
    select: { id: true, platform: true, accountName: true, avatarUrl: true, scopes: true, connectionStatus: true, expiresAt: true },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ accounts });
}
