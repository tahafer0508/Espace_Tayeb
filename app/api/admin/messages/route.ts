import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/services/admin-auth";

/**
 * GET /api/admin/messages — list contact messages (newest first).
 * Supports `?unread=1` to filter to unread only.
 */
export async function GET(req: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const url = new URL(req.url);
  const onlyUnread = url.searchParams.get("unread") === "1";

  const items = await prisma.contactMessage.findMany({
    where: onlyUnread ? { read: false } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  const unreadCount = await prisma.contactMessage.count({ where: { read: false } });

  return NextResponse.json({ items, unreadCount });
}
