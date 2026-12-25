import { getTranslations, getLocale } from "next-intl/server";
import { ProductCard } from "@/components/ProductCard";
import type { ProductRow } from "@/lib/services/catalog.service";

export async function BestSellers({ products }: { products: ProductRow[] }) {
  const [t, locale] = await Promise.all([getTranslations("bestSellers"), getLocale()]);

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-dark mb-4">{t("title")}</h2>
            <div className="w-24 h-1.5 bg-secondary rounded-full mb-4"></div>
            <p className="text-gray-600 text-lg">{t("subtitle")}</p>
          </div>
          <a
            href={`/${locale}/catalogue`}
            className="hidden md:flex items-center gap-2 text-dark font-bold hover:text-primary transition bg-gray-100 hover:bg-gray-200 px-6 py-3 rounded-full"
          >
            {t("viewCatalog")} <i className="fa-solid fa-arrow-right rtl:fa-flip-horizontal"></i>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="mt-10 text-center md:hidden">
          <a
            href={`/${locale}/catalogue`}
            className="inline-flex items-center justify-center gap-2 bg-dark hover:bg-gray-800 text-white font-bold py-3.5 px-8 rounded-full w-full transition shadow-lg"
          >
            {t("viewCatalog")} <i className="fa-solid fa-arrow-right rtl:fa-flip-horizontal"></i>
          </a>
        </div>
      </div>
    </section>
  );
}
