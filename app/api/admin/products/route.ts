import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/services/admin-auth";
import { productCreateSchema } from "@/lib/schemas";

/**
 * POST /api/admin/products — create a product.
 * The `code` is a natural key (used by the Excel import for upsert), so it is
 * unique; a duplicate returns 409.
 */
export async function POST(req: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = productCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.issues },
      { status: 400 }
    );
  }
  const d = parsed.data;

  // The family must exist before the product is created.
  const category = await prisma.category.findUnique({ where: { id: d.categoryId } });
  if (!category) {
    return NextResponse.json({ error: "Famille introuvable." }, { status: 404 });
  }

  try {
    const product = await prisma.product.create({
      data: {
        code: d.code,
        nameAr: d.nameAr,
        nameFr: d.nameFr || null,
        description: d.description || null,
        subFamily: d.subFamily || null,
        unit: d.unit || null,
        tvaRate: d.tvaRate,
        priceHt: d.priceHt ?? null,
        priceTtc: d.priceTtc ?? null,
        minPriceHt: d.minPriceHt ?? null,
        minPriceTtc: d.minPriceTtc ?? null,
        image: d.image || null,
        isFeatured: d.isFeatured,
        stockStatus: d.stockStatus,
        categoryId: d.categoryId,
      },
    });
    return NextResponse.json(product, { status: 201 });
  } catch (e) {
    if (String(e).includes("P2002")) {
      return NextResponse.json(
        { error: "Ce code produit existe déjà." },
        { status: 409 }
      );
    }
    throw e;
  }
}
