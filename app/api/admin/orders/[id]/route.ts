import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminSession, COOKIE_NAME } from "@/lib/services/admin-auth";
import { prisma } from "@/lib/prisma";

const ALLOWED = ["PENDING", "PREPARING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

/**
 * PATCH /api/admin/orders/[id]
 * Body: { status: "PENDING" | "PREPARING" | "SHIPPED" | "DELIVERED" | "CANCELLED" }
 * Requires a valid admin session. Recomputes nothing (prices are locked at order time).
 */
export async function PATCH(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(COOKIE_NAME)?.value)) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const { id } = await params;
  const body = await _req.json().catch(() => null);
  const status = body?.status;
  if (!ALLOWED.includes(status as (typeof ALLOWED)[number])) {
    return NextResponse.json({ error: "Statut invalide." }, { status: 400 });
  }

  const order = await prisma.order.updateMany({
    where: { id, status: { in: [...ALLOWED] } },
    data: { status: status as string },
  });
  if (order.count === 0) {
    return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, status });
}
