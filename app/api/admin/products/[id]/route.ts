import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/services/admin-auth";
import { productUpdateSchema } from "@/lib/schemas";

const editable = [
  "code",
  "nameAr",
  "nameFr",
  "description",
  "subFamily",
  "unit",
  "tvaRate",
  "priceHt",
  "priceTtc",
  "minPriceHt",
  "minPriceTtc",
  "image",
  "isFeatured",
  "stockStatus",
  "categoryId",
] as const;

/**
 * PATCH /api/admin/products/[id] — update a product.
 * The `code` is immutable: it is the natural key used by the Excel import
 * (upsert), so changing it would desynchronize the two. It is stripped
 * from any incoming payload.
 * Empty strings on optional text fields are normalized to null.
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
  const parsed = productUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const source = parsed.data;
  const data: Record<string, unknown> = {};
  for (const key of editable) {
    if (key === "code") continue; // immutable
    if (source[key] === undefined) continue;
    const value = source[key];
    // Optional text/URL fields: "" means "remove".
    if (
      ["nameFr", "description", "subFamily", "unit", "image"].includes(key) &&
      value === ""
    ) {
      data[key] = null;
    } else {
      data[key] = value;
    }
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Aucun champ à mettre à jour." }, { status: 400 });
  }

  // When the family changes, the target family must exist.
  if (typeof data.categoryId === "string") {
    const cat = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!cat) {
      return NextResponse.json({ error: "Famille de destination introuvable." }, { status: 404 });
    }
  }

  try {
    const product = await prisma.product.update({ where: { id }, data });
    return NextResponse.json(product);
  } catch (e) {
    if (String(e).includes("P2002")) {
      return NextResponse.json(
        { error: "Ce code produit est déjà utilisé." },
        { status: 409 }
      );
    }
    if (String(e).includes("P2025")) {
      return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
    }
    throw e;
  }
}

/**
 * DELETE /api/admin/products/[id] — refuse while the product appears in any
 * order line (commercial history must stay intact).
 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const { id } = await params;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return NextResponse.json({ error: "Produit introuvable." }, { status: 404 });
  }

  const orderItems = await prisma.orderItem.count({ where: { productId: id } });
  if (orderItems > 0) {
    return NextResponse.json(
      {
        error: `Impossible : ${orderItems} ligne(s) de commande référencent ce produit. ` +
          `Retirez-le de l'historique avant de le supprimer, ou gardez-le en stock « Rupture ».`
      },
      { status: 409 }
    );
  }

  // Detaching from promotions is implicit: Prisma's join-table rows
  // (_ProductToPromotion) are removed with the product.
  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
