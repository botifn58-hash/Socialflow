import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/security";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function DELETE(request: Request) {
  try {
    const session = await requireSession();
    const { id } = await request.json() as { id?: string };
    if (!id) return NextResponse.json({ error: "Account-ID fehlt." }, { status: 400 });
    const result = await prisma.socialAccount.deleteMany({ where: { id, userId: session.userId } });
    if (!result.count) return NextResponse.json({ error: "Account nicht gefunden." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") return NextResponse.json({ error: "Bitte zuerst anmelden." }, { status: 401 });
    return NextResponse.json({ error: "Account konnte nicht getrennt werden." }, { status: 500 });
  }
}
