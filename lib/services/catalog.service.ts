import { prisma } from "@/lib/prisma";
import { effectivePrice } from "@/lib/domain/pricing";
import type { Product, Promotion, Category } from "@prisma/client";

export type CatalogFilter = {
  q?: string;
  categoryId?: string;
  stockStatus?: string;
  sort?: "name" | "price_asc" | "price_desc";
  page?: number;
  pageSize?: number;
};

export type ProductRow = {
  id: string;
  code: string;
  nameAr: string;
  nameFr: string | null;
  description: string | null;
  subFamily: string | null;
  unit: string | null;
  priceHt: string | null;
  priceTtc: string | null;
  minPriceHt: string | null;
  minPriceTtc: string | null;
  tvaRate: string;
  image: string | null;
  isFeatured: boolean;
  stockStatus: string;
  categoryId: string;
  category: {
    id: string;
    code: string;
    nameAr: string;
    nameFr: string;
    slug: string;
    image: string | null;
  };
  baseTtc: number | null;
  effectiveTtc: number | null;
  discountPct?: number;
  promo: {
    id: string;
    titleAr: string;
    titleFr: string;
    discountPct: string | null;
    promoPrice: string | null;
    endDate: string;
  } | null;
};

function toRow(
  p: Product & { promotions: Promotion[]; category: Category },
  now: Date
): ProductRow {
  const priced = effectivePrice(p, p.promotions, now);
  return {
    id: p.id,
    code: p.code,
    nameAr: p.nameAr,
    nameFr: p.nameFr,
    description: p.description,
    subFamily: p.subFamily,
    unit: p.unit,
    priceHt: p.priceHt == null ? null : p.priceHt.toString(),
    priceTtc: p.priceTtc == null ? null : p.priceTtc.toString(),
    minPriceHt: p.minPriceHt == null ? null : p.minPriceHt.toString(),
    minPriceTtc: p.minPriceTtc == null ? null : p.minPriceTtc.toString(),
    tvaRate: p.tvaRate.toString(),
    image: p.image,
    isFeatured: p.isFeatured,
    stockStatus: p.stockStatus,
    categoryId: p.categoryId,
    category: {
      id: p.category.id,
      code: p.category.code,
      nameAr: p.category.nameAr,
      nameFr: p.category.nameFr,
      slug: p.category.slug,
      image: p.category.image,
    },
    baseTtc: priced.baseTtc,
    effectiveTtc: priced.effectiveTtc,
    discountPct: priced.discountPct,
    promo: priced.promo
      ? {
          id: priced.promo.id,
          titleAr: priced.promo.titleAr,
          titleFr: priced.promo.titleFr,
          discountPct: priced.promo.discountPct?.toString() ?? null,
          promoPrice: priced.promo.promoPrice?.toString() ?? null,
          endDate: priced.promo.endDate.toISOString(),
        }
      : null,
  };
}

const activePromoWhere = () => ({
  isActive: true,
  endDate: { gte: new Date() },
  startDate: { lte: new Date() },
});

/**
 * Promo filter for price computation: only active promos, WITH their explicit
 * product list so targeting (products / family / global) can be resolved.
 */
const promoInclude = () => ({
  where: activePromoWhere(),
  include: { products: { select: { id: true } } },
});

export async function getCategories() {
  return prisma.category.findMany({
    orderBy: [{ order: "asc" }, { nameAr: "asc" }],
    include: { _count: { select: { products: true } } },
  });
}


export async function getProducts(filter: CatalogFilter = {}) {
  const { q, categoryId, stockStatus, sort, page = 1, pageSize = 24 } = filter;

  const where = {
    ...(categoryId ? { categoryId } : {}),
    ...(stockStatus ? { stockStatus } : {}),
    ...(q
      ? {
          OR: [
            { nameAr: { contains: q } },
            { nameFr: { contains: q } },
            { code: { contains: q.toUpperCase() } },
            { code: { contains: q } },
            { subFamily: { contains: q } },
          ],
        }
      : {}),
  };

  const orderBy =
    sort === "price_asc"
      ? [
          { priceTtc: { sort: "asc" as const, nulls: "last" as const } },
          { nameAr: "asc" as const },
        ]
      : sort === "price_desc"
        ? [
            { priceTtc: { sort: "desc" as const, nulls: "last" as const } },
            { nameAr: "asc" as const },
          ]
        : [{ nameAr: "asc" as const }];

  const now = new Date();

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: true,
        promotions: promoInclude(),
      },
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  const rows = items.map((p) => toRow(p, now));

  return {
    items: rows,
    total,
    page,
    pageSize,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getProductByCode(code: string) {
  const p = await prisma.product.findUnique({
    where: { code },
    include: {
      category: true,
      promotions: promoInclude(),
    },
  });
  if (!p) return null;
  return toRow(p, new Date());
}

export async function getFeaturedProducts(limit = 8) {
  const items = await prisma.product.findMany({
    where: { isFeatured: true },
    include: {
      category: true,
      promotions: promoInclude(),
    },
    orderBy: [{ nameAr: "asc" as const }],
    take: limit,
  });
  return items.map((p) => toRow(p, new Date()));
}

export async function getActivePromotions() {
  const now = new Date();
  const promos = await prisma.promotion.findMany({
    where: { isActive: true, endDate: { gte: now }, startDate: { lte: now } },
    include: {
      products: {
        include: { category: true, promotions: promoInclude() },
      },
      category: true,
    },
    orderBy: [{ endDate: "asc" as const }],
  });
  // Keep only promos with at least one product, map rows
  return promos.map((pr) => ({
    ...pr,
    products: pr.products.map((p) => toRow(p, now)),
  }));
}

export async function getAllPromotions() {
  return prisma.promotion.findMany({
    include: {
      products: { include: { category: true, promotions: promoInclude() } },
      category: true,
    },
    orderBy: [{ endDate: "desc" as const }],
  });
}
