import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { CUSTOMER_SESSION_COOKIE } from "@/lib/services/account.server";

/**
 * POST /api/account/logout — destroy the current session.
 */
export async function POST() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { token } });
  }
  jar.delete(CUSTOMER_SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}
