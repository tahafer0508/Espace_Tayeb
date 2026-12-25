"use client";

import { useTranslations } from "next-intl";

export function WhatsAppButton() {
  const t = useTranslations("whatsapp");
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "212600229846";
  const msg = encodeURIComponent(t("defaultMsg"));
  const href = `https://wa.me/${number}?text=${msg}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 rtl:left-6 rtl:right-auto bg-[#25D366] hover:bg-[#128C7E] text-white w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center text-3xl md:text-4xl shadow-[0_4px_14px_0_rgba(37,211,102,0.5)] transition-all duration-300 hover:scale-110 z-50 group"
      aria-label="WhatsApp"
    >
      <i className="fa-brands fa-whatsapp"></i>
      <span className="absolute right-full rtl:right-auto rtl:left-full me-4 rtl:ms-4 rtl:me-0 top-1/2 -translate-y-1/2 bg-white text-dark text-sm font-semibold px-4 py-2.5 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-300 whitespace-nowrap pointer-events-none border border-gray-100 flex items-center">
        {t("tooltip")}
      </span>
    </a>
  );
}
