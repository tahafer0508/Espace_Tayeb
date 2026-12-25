import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminSessionCookie, COOKIE_NAME } from "@/lib/services/admin-auth";

/**
 * POST /api/admin/login
 * Body: { password: string }
 * On success: set a signed 12h session cookie and return ok.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";

  const secret = process.env.ADMIN_PASSWORD || "";
  if (!secret || password.length === 0 || password !== secret) {
    return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
  }

  const token = createAdminSessionCookie();
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 12 * 3600,
  });

  return NextResponse.json({ ok: true });
}
