import { prisma } from "@/lib/prisma";
import { PromotionsPanel } from "./PromotionsPanel";

export const dynamic = "force-dynamic";

type AdminPromoRow = {
  id: string;
  titleAr: string;
  titleFr: string;
  description: string | null;
  discountPct: number | null;
  promoPrice: number | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  image: string | null;
  categoryId: string | null;
  category: { id: string; code: string; nameAr: string; nameFr: string } | null;
  productIds: string[];
  productCount: number;
};

export default async function AdminPromotionsPage() {
  const [promos, categories, products] = await Promise.all([
    prisma.promotion.findMany({
      orderBy: [{ endDate: "desc" }],
      include: {
        category: true,
        products: { select: { id: true } },
      },
    }),
    prisma.category.findMany({
      select: { id: true, code: true, nameAr: true, nameFr: true },
      orderBy: [{ order: "asc" }, { nameAr: "asc" }],
    }),
    prisma.product.findMany({
      select: { id: true, code: true, nameAr: true, nameFr: true, categoryId: true },
      orderBy: { nameAr: "asc" },
    }),
  ]);

  const rows: AdminPromoRow[] = promos.map((p) => ({
    id: p.id,
    titleAr: p.titleAr,
    titleFr: p.titleFr,
    description: p.description,
    discountPct: p.discountPct == null ? null : Number(p.discountPct),
    promoPrice: p.promoPrice == null ? null : Number(p.promoPrice),
    startDate: p.startDate.toISOString(),
    endDate: p.endDate.toISOString(),
    isActive: p.isActive,
    image: p.image,
    categoryId: p.categoryId,
    category: p.category,
    productIds: p.products.map((x) => x.id),
    productCount: p.products.length,
  }));

  return (
    <PromotionsPanel
      rows={rows}
      categories={categories}
      products={products.map((p) => ({ ...p, familyName: categories.find((c) => c.id === p.categoryId)?.nameFr ?? "" }))}
    />
  );
}
