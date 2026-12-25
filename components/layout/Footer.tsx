import { useLocale, useTranslations } from "next-intl";

export function Footer() {
  const t = useTranslations("footer");
  const tn = useTranslations("nav");
  const locale = useLocale();

  const quickLinks: Array<{ label: string; href: string }> = [
    { label: tn("catalog"), href: "/catalogue" },
    { label: tn("promotions"), href: "/promotions" },
    { label: tn("myAccount"), href: "/commande" },
  ];

  const serviceLinks = [
    t("faq"),
    t("deliveryTerms"),
    t("terms"),
    t("returns"),
    t("payments"),
  ];

  return (
    <footer className="bg-gray-900 text-gray-300 pt-20 pb-8 border-t-8 border-primary">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-16">
          {/* About */}
          <div className="lg:col-span-4">
            <a href={`/${locale}`} className="text-2xl font-bold text-white flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-primary rounded flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/logo.png" alt="Logo" className="w-full h-full object-contain p-0.5 bg-white" />
              </div>
              <span>
                {locale === "ar" ? (
                  <>
                    <span>تخفيضات </span>
                    <span className="text-primary"> الطيب </span>
                  </>
                ) : (
                  <>
                    <span>Tayeb</span>
                    <span className="text-primary">Alimentation</span>
                  </>
                )}
              </span>
            </a>
            <p className="text-gray-400 text-sm leading-relaxed mb-8">{t("about")}</p>
            <div className="flex space-x-3 rtl:space-x-reverse">
              <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary transition shadow-sm text-lg">
                <i className="fa-brands fa-facebook-f"></i>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary transition shadow-sm text-lg">
                <i className="fa-brands fa-instagram"></i>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-primary transition shadow-sm text-lg">
                <i className="fa-brands fa-linkedin-in"></i>
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <h4 className="text-white font-bold text-lg mb-6 relative pb-2 inline-block">
              {t("quickLinks")}
              <span className="absolute bottom-0 left-0 rtl:left-auto rtl:right-0 w-1/2 h-0.5 bg-primary rounded-full"></span>
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <a href={`/${locale}${l.href}`} className="text-gray-400 hover:text-primary transition flex items-center">
                    <i className="fa-solid fa-angle-right text-xs me-2 text-gray-600 rtl:fa-flip-horizontal rtl:me-0 rtl:ms-2"></i>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Service */}
          <div className="lg:col-span-3">
            <h4 className="text-white font-bold text-lg mb-6 relative pb-2 inline-block">
              {t("service")}
              <span className="absolute bottom-0 left-0 rtl:left-auto rtl:right-0 w-1/2 h-0.5 bg-primary rounded-full"></span>
            </h4>
            <ul className="space-y-3">
              {serviceLinks.map((l) => (
                <li key={l}>
                  <a href={`/${locale}/contact`} className="text-gray-400 hover:text-primary transition flex items-center">
                    <i className="fa-solid fa-angle-right text-xs me-2 text-gray-600 rtl:fa-flip-horizontal rtl:me-0 rtl:ms-2"></i>
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3">
            <h4 className="text-white font-bold text-lg mb-6 relative pb-2 inline-block">
              {t("contact")}
              <span className="absolute bottom-0 left-0 rtl:left-auto rtl:right-0 w-1/2 h-0.5 bg-primary rounded-full"></span>
            </h4>
            <ul className="space-y-4">
              <li className="flex items-start">
                <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center shrink-0 me-3 rtl:me-0 rtl:ms-3">
                  <i className="fa-solid fa-location-dot text-primary text-sm"></i>
                </div>
                <span className="text-sm text-gray-400 pt-1.5">{t("location")}</span>
              </li>
              <li className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center shrink-0 me-3 rtl:me-0 rtl:ms-3">
                  <i className="fa-solid fa-phone text-primary text-sm"></i>
                </div>
                <span className="text-sm text-gray-400">+212 6 00 22 98 46 </span>
              </li>
              <li className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center shrink-0 me-3 rtl:me-0 rtl:ms-3">
                  <i className="fa-solid fa-envelope text-primary text-sm"></i>
                </div>
                <span className="text-sm text-gray-400">contact@tayebalimentation.ma</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 gap-4">
          <p>{t("copyright")}</p>
          <div className="flex items-center space-x-3 rtl:space-x-reverse">
            <span>{t("securePayments")}</span>
            <i className="fa-brands fa-cc-visa text-2xl hover:text-white transition cursor-pointer" title="Visa"></i>
            <i className="fa-brands fa-cc-mastercard text-2xl hover:text-white transition cursor-pointer" title="Mastercard"></i>
            <i className="fa-solid fa-money-bill-wave text-2xl hover:text-white transition cursor-pointer" title="Cash on delivery"></i>
          </div>
        </div>
      </div>
    </footer>
  );
}
