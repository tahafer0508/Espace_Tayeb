import { getCategories, getProducts } from "@/lib/services/catalog.service";
import { CatalogFilters } from "@/components/catalog/CatalogFilters";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 60;

export default async function CatalogPage({
  searchParams,
  params,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  params: Promise<{ locale: string }>;
}) {
  const sp = await searchParams;
  const { locale } = await params;

  const q = typeof sp.q === "string" ? sp.q : "";
  const catSlug = typeof sp.cat === "string" ? sp.cat : "";
  const sort = (sp.sort === "price_asc" || sp.sort === "price_desc" ? sp.sort : "name") as
    | "name"
    | "price_asc"
    | "price_desc";
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : 1) || 1);
  const pageSize = 24;

  const categories = await getCategories();
  const result = await getProducts({
    q,
    categoryId: catSlug ? categories.find((c) => c.slug === catSlug)?.id : undefined,
    sort,
    page,
    pageSize,
  });

  const activeCat = categories.find((c) => c.slug === catSlug);
  const catTitle = activeCat ? (locale === "fr" ? activeCat.nameFr : activeCat.nameAr) : null;

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="container mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-dark mb-2">{catTitle ?? "Catalogue"}</h1>
          {activeCat && (
            <p className="text-gray-500">
              {result.total} article{result.total > 1 ? "s" : ""}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <CatalogFilters categories={categories} />
          </aside>

          <div className="lg:col-span-3">
            {result.items.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-3xl text-gray-300 mb-4">
                  <i className="fa-solid fa-box-open"></i>
                </div>
                <p className="text-gray-500 font-medium">
                  {q ? "Aucun résultat pour votre recherche" : "Aucun produit dans cette famille pour le moment"}
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {result.items.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>

                {result.pages > 1 && (
                  <Pagination page={result.page} pages={result.pages} catSlug={catSlug} />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Pagination({ page, pages, catSlug }: { page: number; pages: number; catSlug: string }) {
  const qs = (p: number) =>
    `?${new URLSearchParams({ ...(catSlug ? { cat: catSlug } : {}), page: String(p) }).toString()}`;
  return (
    <div className="flex items-center justify-center gap-2 mt-10">
      {page > 1 && (
        <a
          href={qs(page - 1)}
          className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:border-primary transition"
        >
          <i className="fa-solid fa-chevron-left rtl:fa-flip-horizontal text-sm"></i>
        </a>
      )}
      {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
        <a
          key={p}
          href={qs(p)}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition ${
            p === page ? "bg-primary text-white" : "bg-white border border-gray-200 hover:border-primary"
          }`}
        >
          {p}
        </a>
      ))}
      {page < pages && (
        <a
          href={qs(page + 1)}
          className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center hover:border-primary transition"
        >
          <i className="fa-solid fa-chevron-right rtl:fa-flip-horizontal text-sm"></i>
        </a>
      )}
    </div>
  );
}
