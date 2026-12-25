import { getTranslations, getLocale } from "next-intl/server";
import { getCategories } from "@/lib/services/catalog.service";

// Fallback images per family code
const CATEGORY_IMAGES: Record<string, string> = {
  "PRODUITS Nettoyage": "https://images.unsplash.com/photo-1583258292688-d0213dc5a3a8?auto=format&fit=crop&w=400&q=80",
  "PRODUITS BEAUTE": "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=400&q=80",
  "PRODUITS FARINE": "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=400&q=80",
  "ALIMENTATION": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=400&q=80",
  "SERVIETTES": "https://images.unsplash.com/photo-1595000720499-52e42337d16d?auto=format&fit=crop&w=400&q=80",
};
const FALLBACK = "https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=400&q=80";

export async function CategoryGrid() {
  const [t, locale, categories] = await Promise.all([
    getTranslations("categories"),
    getLocale(),
    getCategories(),
  ]);

  return (
    <section className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-dark mb-4">{t("title")}</h2>
          <div className="w-24 h-1.5 bg-primary mx-auto rounded-full mb-6"></div>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">{t("subtitle")}</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
          {categories.map((cat, idx) => {
            const img = cat.image ?? CATEGORY_IMAGES[cat.code] ?? FALLBACK;
            return (
              <a
                key={cat.id}
                href={`/${locale}/catalogue?cat=${cat.slug}`}
                className={`group relative rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all block h-52 md:h-64 ${
                  idx === categories.length - 1 ? "col-span-2 lg:col-span-1" : ""
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={locale === "fr" ? cat.nameFr : cat.nameAr}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-5">
                  <h3 className="text-white font-bold text-lg mb-1 line-clamp-2">
                    {locale === "fr" ? cat.nameFr : cat.nameAr}
                  </h3>
                  <span className="text-primary font-medium text-sm opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0 flex items-center gap-1.5">
                    {t("discover")}
                    <i className="fa-solid fa-arrow-right rtl:fa-flip-horizontal text-xs"></i>
                  </span>
                </div>
                <span className="absolute bottom-5 right-5 rtl:right-auto rtl:left-5 text-white/70 text-xs bg-black/40 rounded-full px-2.5 py-1 backdrop-blur-sm">
                  {cat._count.products}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
