import { prisma } from "@/lib/prisma";
import { FamiliesPanel } from "./FamiliesPanel";

export const dynamic = "force-dynamic";

type AdminFamilyRow = {
  id: string;
  code: string;
  nameAr: string;
  nameFr: string;
  slug: string;
  image: string | null;
  order: number;
  productCount: number;
};

export default async function AdminFamiliesPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { nameAr: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  const rows: AdminFamilyRow[] = categories.map((c) => ({
    id: c.id,
    code: c.code,
    nameAr: c.nameAr,
    nameFr: c.nameFr,
    slug: c.slug,
    image: c.image,
    order: c.order,
    productCount: c._count.products,
  }));

  return <FamiliesPanel rows={rows} />;
}
