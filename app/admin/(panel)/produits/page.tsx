import { prisma } from "@/lib/prisma";
import { getProducts } from "@/lib/services/catalog.service";
import { ProductsPanel } from "./ProductsPanel";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;

  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  const pageSize = 25;
  const q = sp.q?.trim() || undefined;
  const categoryId = sp.family || undefined;
  const stockStatus = sp.stock || undefined;
  const sort = sp.sort === "price_asc" || sp.sort === "price_desc" ? sp.sort : "name";

  const [result, categories] = await Promise.all([
    getProducts({ q, categoryId, stockStatus, sort, page, pageSize }),
    prisma.category.findMany({
      select: { id: true, code: true, nameAr: true, nameFr: true },
      orderBy: [{ order: "asc" }, { nameAr: "asc" }],
    }),
  ]);

  return (
    <ProductsPanel
      rows={result.items}
      total={result.total}
      page={result.page}
      pages={result.pages}
      categories={categories}
      activeQuery={q}
      activeFamily={categoryId}
      activeStock={stockStatus}
      activeSort={sort}
    />
  );
}
