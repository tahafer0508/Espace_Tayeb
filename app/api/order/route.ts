import { NextResponse } from "next/server";
import { checkoutSchema } from "@/lib/schemas";
import { placeOrder } from "@/lib/services/order.service";

// Simple in-memory rate limit (guardrail: light anti-spam)
const buckets = new Map<string, { count: number; reset: number }>();
function rateLimited(key: string, max = 5, windowSec = 60) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now > b.reset) {
    buckets.set(key, { count: 1, reset: now + windowSec * 1000 });
    return false;
  }
  b.count++;
  return b.count > max;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Corps de requête invalide." }, { status: 400 });

  // Honeypot guard: if the client filled the hidden field, reject silently.
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ orderNumber: "HONEY-TRAP" }, { status: 200 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip, 5, 60)) {
    return NextResponse.json({ error: "Trop de tentatives, réessayez plus tard." }, { status: 429 });
  }

  try {
    const result = await placeOrder(parsed.data);
    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (e) {
    console.error("[checkout] error:", e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Erreur serveur." },
      { status: 500 }
    );
  }
}
