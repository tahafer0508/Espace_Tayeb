import { getTranslations, getLocale } from "next-intl/server";
import { ProductCard } from "@/components/ProductCard";
import type { ProductRow } from "@/lib/services/catalog.service";

export async function PromoBand({ products }: { products: ProductRow[] }) {
  const [t, locale] = await Promise.all([getTranslations("promos"), getLocale()]);

  if (products.length === 0) return null;

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-dark mb-4 flex items-center gap-3">
              <i className="fa-solid fa-fire-flame-curved text-secondary"></i>
              {t("title")}
            </h2>
            <div className="w-24 h-1.5 bg-primary rounded-full mb-4"></div>
            <p className="text-gray-600 text-lg">{t("subtitle")}</p>
          </div>
          <a
            href={`/${locale}/promotions`}
            className="hidden md:flex items-center gap-2 text-secondary font-bold hover:text-secondaryDark transition px-6 py-3 rounded-full border-2 border-secondary/30 hover:border-secondary"
          >
            {t("viewAll")} <i className="fa-solid fa-arrow-right rtl:fa-flip-horizontal"></i>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {products.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>

        <div className="mt-10 text-center md:hidden">
          <a
            href={`/${locale}/promotions`}
            className="inline-flex items-center justify-center gap-2 bg-secondary hover:bg-secondaryDark text-white font-bold py-3.5 px-8 rounded-full w-full transition shadow-lg"
          >
            {t("viewAll")} <i className="fa-solid fa-arrow-right rtl:fa-flip-horizontal"></i>
          </a>
        </div>
      </div>
    </section>
  );
}
