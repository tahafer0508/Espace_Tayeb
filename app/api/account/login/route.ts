import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword, createSession } from "@/lib/services/auth.service";
import { CUSTOMER_SESSION_COOKIE } from "@/lib/services/account.server";
import { phoneSchema } from "@/lib/schemas";

const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1),
});

/**
 * POST /api/account/login
 * Authenticates by phone + password. Customers that ordered via the public
 * checkout WITHOUT a password get a friendly message (activation instead).
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const { phone, password } = parsed.data;

  const customer = await prisma.customer.findUnique({ where: { phone } });
  if (!customer) {
    return NextResponse.json({ error: "Aucun compte trouvé pour ce numéro.", needsRegister: true }, { status: 404 });
  }
  const ok = await verifyPassword(password, customer.password);
  if (!ok) {
    // Si le mot de passe en base ne contient pas ':', il est en clair.
    if (customer.password && !customer.password.includes(":")) {
       return NextResponse.json({ error: "Sécurité : mot de passe en clair détecté. Contactez l'admin pour réinitialisation." }, { status: 400 });
    }
    // No password stored yet = customer created by the public checkout form.
    if (!customer.password) {
      return NextResponse.json(
        {
          error: "Ce compte n'a pas encore de mot de passe (créé lors d'une commande). Utilisez « Créer mon compte » pour l'activer.",
          needsActivation: true,
        },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Mot de passe incorrect." }, { status: 401 });
  }

  const { token } = await createSession(customer.id);
  const jar = await cookies();
  jar.set(CUSTOMER_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 72 * 3600,
  });

  return NextResponse.json({ ok: true });
}
