import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/services/admin-auth";
import { familyCreateSchema } from "@/lib/schemas";

/** GET /api/admin/categories — list all families with their product count. */
export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { nameAr: "asc" }],
    include: { _count: { select: { products: true } } },
  });
  return NextResponse.json(categories);
}

/** POST /api/admin/categories — create a family (validated by familyCreateSchema). */
export async function POST(req: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = familyCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Données invalides.", issues: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const cat = await prisma.category.create({
      data: {
        code: parsed.data.code,
        nameAr: parsed.data.nameAr,
        nameFr: parsed.data.nameFr,
        slug: parsed.data.slug,
        order: parsed.data.order ?? 0,
        image: parsed.data.image || null,
      },
    });
    return NextResponse.json(cat, { status: 201 });
  } catch (e) {
    if (String(e).includes("P2002")) {
      return NextResponse.json(
        { error: "Cette famille (code ou slug) existe déjà." },
        { status: 409 }
      );
    }
    throw e;
  }
}
