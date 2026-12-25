import { NextResponse } from "next/server";
import { ratingSchema } from "@/lib/schemas";
import { submitRating } from "@/lib/services/order.service";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Corps invalide." }, { status: 400 });
  const parsed = ratingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Trop court / invalide.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  await submitRating(parsed.data.orderId, parsed.data.rating, parsed.data.comment);
  return NextResponse.json({ ok: true }, { status: 200 });
}
