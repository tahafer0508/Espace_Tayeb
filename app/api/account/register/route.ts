import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { registerCustomer, createSession } from "@/lib/services/auth.service";
import { CUSTOMER_SESSION_COOKIE } from "@/lib/services/account.server";
import { phoneSchema } from "@/lib/schemas";

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: phoneSchema,
  password: z.string().min(8).max(100).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
});

/**
 * POST /api/account/register
 * Creates the customer (or activates an existing phone created via public
 * checkout) and opens a 72h session.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const { name, phone, password, address, city } = parsed.data;

  const customer = await registerCustomer({
    name,
    phone,
    password: password || undefined,
    address: address || undefined,
    city: city || undefined,
  });

  const { token } = await createSession(customer.customer.id);
  const jar = await cookies();
  jar.set(CUSTOMER_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 72 * 3600,
  });

  return NextResponse.json({ ok: true, customer: customer.customer }, { status: 201 });
}
