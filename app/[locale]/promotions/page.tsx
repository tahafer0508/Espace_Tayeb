import { getActivePromotions } from "@/lib/services/catalog.service";
import { getTranslations, getLocale } from "next-intl/server";
import { ProductCard } from "@/components/ProductCard";

export const revalidate = 60;

function daysLeft(endDate: string | Date, locale: string): string {
  const d = new Date(endDate).getTime() - Date.now();
  const days = Math.max(0, Math.ceil(d / 86400000));
  if (days === 0) return locale === "ar" ? "اليوم" : "aujourd'hui";
  return locale === "ar" ? `${days} يوم` : `${days} j`;
}

export default async function PromotionsPage() {
  const t = await getTranslations("promos");
  const locale = await getLocale();
  const promos = await getActivePromotions();

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-dark text-white py-16 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-secondary/20 flex items-center justify-center text-4xl">
              <i className="fa-solid fa-fire-flame-curved text-secondary"></i>
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">{t("title")}</h1>
              <p className="text-gray-300 mt-1">{t("subtitle")}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {promos.length === 0 ? (
          <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center">
            <i className="fa-solid fa-tag text-4xl text-gray-300 mb-4"></i>
            <p className="text-gray-500 font-medium">Aucune promotion active pour le moment</p>
          </div>
        ) : (
          <div className="space-y-8">
            {promos.map((promo) => (
              <div key={promo.id} className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
                <div className="p-6 md:p-8 flex flex-col md:flex-row gap-6">
                  {/* Promo info */}
                  <div className="md:w-1/3 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="bg-secondary text-white text-xs font-bold px-3 py-1.5 rounded-full">
                        {promo.discountPct ? `-${promo.discountPct}%` : "PROMO"}
                      </span>
                      <span className="text-xs text-gray-400 font-medium">
                        {t("until")} {daysLeft(promo.endDate, locale === "ar" ? "ar" : "fr")}
                      </span>
                    </div>
                    <h2 className="text-xl md:text-2xl font-bold text-dark mb-2">
                      {locale === "fr" ? promo.titleFr : promo.titleAr}
                    </h2>
                    {promo.description && (
                      <p className="text-gray-500 text-sm mb-4">{promo.description}</p>
                    )}
                    {promo.category && (
                      <p className="text-xs text-gray-400 font-medium">
                        {t("validPeriod")} · {locale === "fr" ? promo.category.nameFr : promo.category.nameAr}
                      </p>
                    )}
                  </div>

                  {/* Products in this promo */}
                  <div className="md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {promo.products.slice(0, 4).map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
