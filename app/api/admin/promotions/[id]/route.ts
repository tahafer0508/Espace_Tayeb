import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/services/admin-auth";
import { promoUpdateSchema } from "@/lib/schemas";
import type { Prisma } from "@prisma/client";

/**
 * PATCH /api/admin/promotions/[id]
 * Sending `productIds` replaces the whole explicit product list.
 * Sending `categoryId: null` clears the family target.
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = promoUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const d = parsed.data;

  const promo = await prisma.promotion.findUnique({ where: { id } });
  if (!promo) {
    return NextResponse.json({ error: "Promotion introuvable." }, { status: 404 });
  }

  const data: Prisma.PromotionUpdateInput = {};
  if (d.titleAr !== undefined) data.titleAr = d.titleAr;
  if (d.titleFr !== undefined) data.titleFr = d.titleFr;
  if (d.description !== undefined) data.description = d.description === "" ? null : d.description;
  if (d.discountPct !== undefined) data.discountPct = d.discountPct;
  if (d.promoPrice !== undefined) data.promoPrice = d.promoPrice;
  if (d.isActive !== undefined) data.isActive = d.isActive;
  if (d.image !== undefined) data.image = d.image === "" ? null : d.image;
  if (d.categoryId !== undefined) {
    if (d.categoryId === null) data.category = { disconnect: true };
    else data.category = { connect: { id: d.categoryId } };
  }

  // Dates: coerce on edit too, and validate end > start (against current values).
  if (d.startDate !== undefined) data.startDate = d.startDate;
  if (d.endDate !== undefined) data.endDate = d.endDate;
  const effStart = d.startDate ?? promo.startDate;
  const effEnd = d.endDate ?? promo.endDate;
  if (effEnd <= effStart) {
    return NextResponse.json(
      { error: "La date de fin doit être postérieure à la date de début." },
      { status: 400 }
    );
  }

  // Family target changed → must exist.
  if (d.categoryId && !(await prisma.category.findUnique({ where: { id: d.categoryId } }))) {
    return NextResponse.json({ error: "Famille de destination introuvable." }, { status: 404 });
  }

  // Full product-list replacement.
  if (Array.isArray(d.productIds)) {
    const productIds = d.productIds.filter(Boolean);
    const found = await prisma.product.count({ where: { id: { in: productIds } } });
    if (found !== new Set(productIds).size) {
      return NextResponse.json(
        { error: "Certains produits référencés n'existent pas." },
        { status: 400 }
      );
    }
    data.products = { set: productIds.map((pid) => ({ id: pid })) };
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Aucun champ à mettre à jour." }, { status: 400 });
  }

  const updated = await prisma.promotion.update({
    where: { id },
    data,
    include: { products: { select: { id: true, code: true, nameAr: true } } },
  });
  return NextResponse.json(updated);
}

/**
 * DELETE /api/admin/promotions/[id] — remove a promotion.
 * Order lines keep their locked prices (OrderItem.promotionId is
 * informational; deleting the promo would only null it out via the FK
 * being optional).
 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const { id } = await params;

  const promo = await prisma.promotion.findUnique({ where: { id } });
  if (!promo) {
    return NextResponse.json({ error: "Promotion introuvable." }, { status: 404 });
  }

  const orderItems = await prisma.orderItem.count({ where: { promotionId: id } });
  await prisma.orderItem.updateMany({
    where: { promotionId: id },
    data: { promotionId: null },
  });
  await prisma.promotion.delete({ where: { id } });
  return NextResponse.json({ ok: true, detachedOrderItems: orderItems });
}
