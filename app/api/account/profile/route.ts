import { NextResponse } from "next/server";
import { z } from "zod";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getAccount } from "@/lib/services/account.server";
import { hashPassword } from "@/lib/services/auth.service";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  city: z.string().trim().max(80).optional().or(z.literal("")),
  newPassword: z.string().min(8).max(100).optional(),
});

/**
 * PATCH /api/account/profile
 * Update name / address / city, and optionally set a new password
 * (e.g. to activate a customer that had no password).
 */
export async function PATCH(req: Request) {
  const account = await getAccount();
  if (!account) return NextResponse.json({ error: "Non authentifié." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const { name, address, city, newPassword } = parsed.data;

  const data: Record<string, unknown> = {};
  if (name !== undefined) data.name = name;
  if (address !== undefined) data.address = address || null;
  if (city !== undefined) data.city = city || null;
  if (newPassword) data.password = hashPassword(newPassword, randomBytes(16).toString("hex"));

  const customer = await prisma.customer.update({
    where: { id: account.customer.id },
    data,
  });

  return NextResponse.json({
    ok: true,
    customer: {
      name: customer.name,
      phone: customer.phone,
      address: customer.address,
      city: customer.city,
    },
  });
}
