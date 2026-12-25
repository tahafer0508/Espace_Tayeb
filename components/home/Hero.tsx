import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";

export function Hero() {
  const t = useTranslations("hero");
  const locale = useLocale();

  return (
    <section className="relative h-[500px] md:h-[600px] flex items-center bg-dark overflow-hidden">
      <div className="absolute inset-0 w-full h-full">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1200&q=80"
          alt="Rayons d'un supermarché"
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent rtl:bg-gradient-to-l"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10 text-center md:text-left rtl:md:text-right">
        <div className="max-w-2xl text-white">
          <span className="inline-block py-1.5 px-4 rounded-full bg-primary/90 text-sm font-semibold mb-6 backdrop-blur-sm border border-primary/50 shadow-lg">
            {t("badge")}
          </span>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6 tracking-tight">
            {t("title")}
          </h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8 font-light max-w-xl mx-auto md:mx-0">
            {t("subtitle")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start rtl:md:justify-end">
            <a
              href={`/${locale}/catalogue`}
              className="bg-primary hover:bg-primaryDark text-white font-bold py-3.5 px-8 rounded-full shadow-lg transition-all transform hover:-translate-y-1 flex items-center justify-center gap-2"
            >
              {t("discover")}
              <i className="fa-solid fa-arrow-right rtl:fa-flip-horizontal"></i>
            </a>
            <a
              href={`/${locale}/contact`}
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/30 font-bold py-3.5 px-8 rounded-full transition-all flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-file-invoice"></i> {t("quote")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
