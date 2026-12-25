"use client";

import { useLocale, useTranslations } from "next-intl";

export function TopBar() {
  const t = useTranslations("topbar");
  const locale = useLocale();
  const phone = "+212 6 00 22 98 46";
  const email = "contact@tayebalimentation.ma";

  return (
    <div className="bg-dark text-white text-xs md:text-sm py-2 hidden md:block">
      <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center space-x-6 rtl:space-x-reverse">
          <a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-primary transition flex items-center">
            <i className="fa-solid fa-phone mr-2 text-primary rtl:mr-0 rtl:ml-2"></i> {phone}
          </a>
          <a href={`mailto:${email}`} className="hover:text-primary transition flex items-center">
            <i className="fa-solid fa-envelope mr-2 text-primary rtl:mr-0 rtl:ml-2"></i> {email}
          </a>
        </div>
        <div className="flex items-center space-x-4 rtl:space-x-reverse">
          <a href={`/${locale}/compte/mes-commandes`} className="hover:text-primary transition">
            {t("tracking")}
          </a>
          <span className="text-gray-600">|</span>
          <a
            href={`/${locale}/catalogue`}
            className="text-secondary font-semibold hover:text-white transition flex items-center"
          >
            <i className="fa-solid fa-box-open mr-1 rtl:mr-0 rtl:ml-1"></i> {t("wholesaleSale")}
          </a>
        </div>
      </div>
    </div>
  );
}
