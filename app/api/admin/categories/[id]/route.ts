import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/services/admin-auth";

const editable = {
  nameAr: true,
  nameFr: true,
  slug: true,
  order: true,
  image: true,
};

/**
 * PATCH /api/admin/categories/[id] — update nameAr/nameFr/slug/order/image.
 * The business `code` is immutable (products and promos reference it).
 * DELETE is refused while the family still contains products.
 */
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const { id } = await params;
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return NextResponse.json({ error: "Corps invalide." }, { status: 400 });

  const data: Record<string, unknown> = {};
  for (const key of Object.keys(editable)) {
    if (body[key] !== undefined) data[key] = key === "image" ? (body[key] || null) : body[key];
  }
  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Aucun champ à mettre à jour." }, { status: 400 });
  }

  try {
    const cat = await prisma.category.update({ where: { id }, data });
    return NextResponse.json(cat);
  } catch (e) {
    if (String(e).includes("P2002")) {
      return NextResponse.json(
        { error: "Ce code ou ce slug est déjà utilisé par une autre famille." },
        { status: 409 }
      );
    }
    if (String(e).includes("P2025")) {
      return NextResponse.json({ error: "Famille introuvable." }, { status: 404 });
    }
    throw e;
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const { id } = await params;

  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    return NextResponse.json(
      { error: `Impossible : ${count} produit(s) sont rattachés à cette famille.` },
      { status: 409 }
    );
  }

  // Promotions may reference the family (optional) — detach them first.
  await prisma.promotion.updateMany({
    where: { categoryId: id },
    data: { categoryId: null },
  });
  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
