import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/services/admin-auth";

/**
 * PATCH /api/admin/messages/[id] — mark as read/unread ({ read: boolean }).
 * DELETE /api/admin/messages/[id] — remove a message.
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (typeof body?.read !== "boolean") {
    return NextResponse.json({ error: "Champ 'read' (boolean) requis." }, { status: 400 });
  }

  try {
    const item = await prisma.contactMessage.update({
      where: { id },
      data: { read: body.read },
    });
    return NextResponse.json(item);
  } catch (e) {
    if (String(e).includes("P2025")) {
      return NextResponse.json({ error: "Message introuvable." }, { status: 404 });
    }
    throw e;
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const { id } = await params;
  try {
    await prisma.contactMessage.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (String(e).includes("P2025")) {
      return NextResponse.json({ error: "Message introuvable." }, { status: 404 });
    }
    throw e;
  }
}
