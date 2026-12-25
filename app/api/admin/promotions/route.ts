import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/services/admin-auth";
import { promoCreateSchema } from "@/lib/schemas";

/**
 * POST /api/admin/promotions — create a promotion.
 * Targeting: a family (categoryId), specific products (productIds), or
 * neither (global). At least one of discountPct / promoPrice should be set
 * for the promo to have any effect on prices.
 */
export async function POST(req: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = promoCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const d = parsed.data;

  if (d.discountPct == null && d.promoPrice == null) {
    return NextResponse.json(
      { error: "Définissez une remise (%) ou un prix promo." },
      { status: 400 }
    );
  }
  if (d.endDate <= d.startDate) {
    return NextResponse.json(
      { error: "La date de fin doit être postérieure à la date de début." },
      { status: 400 }
    );
  }

  // Validate the family when provided.
  if (d.categoryId) {
    const cat = await prisma.category.findUnique({ where: { id: d.categoryId } });
    if (!cat) {
      return NextResponse.json({ error: "Famille introuvable." }, { status: 404 });
    }
  }

  const productIds = (d.productIds ?? []).filter(Boolean);
  // Validate the products when provided.
  if (productIds.length > 0) {
    const found = await prisma.product.count({ where: { id: { in: productIds } } });
    if (found !== new Set(productIds).size) {
      return NextResponse.json(
        { error: "Certains produits référencés n'existent pas." },
        { status: 400 }
      );
    }
  }

  const promo = await prisma.promotion.create({
    data: {
      titleAr: d.titleAr,
      titleFr: d.titleFr,
      description: d.description || null,
      discountPct: d.discountPct ?? null,
      promoPrice: d.promoPrice ?? null,
      startDate: d.startDate,
      endDate: d.endDate,
      isActive: d.isActive,
      image: d.image || null,
      categoryId: d.categoryId || null,
      products: { connect: productIds.map((id) => ({ id })) },
    },
    include: { products: { select: { id: true, code: true, nameAr: true } } },
  });
  return NextResponse.json(promo, { status: 201 });
}
