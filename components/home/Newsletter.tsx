"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";

export function Newsletter() {
  const t = useTranslations("newsletter");
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <section className="bg-primary relative overflow-hidden">
      {/* decorative pattern */}
      <div className="absolute inset-0 opacity-10">
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="pattern-circles" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
              <circle cx="20" cy="20" r="2" fill="currentColor"></circle>
            </pattern>
          </defs>
          <rect x="0" y="0" width="100%" height="100%" fill="url(#pattern-circles)"></rect>
        </svg>
      </div>

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row items-center gap-8 bg-white/10 backdrop-blur-md p-8 md:p-10 rounded-3xl border border-white/20 shadow-xl">
          <div className="text-white flex-1 text-center lg:text-start rtl:lg:text-end">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">{t("title")}</h2>
            <p className="text-green-50 text-lg">{t("subtitle")}</p>
          </div>
          <div className="w-full flex-1">
            {done ? (
              <div className="flex items-center justify-center gap-3 bg-white/20 rounded-full px-6 py-4 text-white font-semibold">
                <i className="fa-solid fa-circle-check"></i> {t("success")}
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (email.trim()) setDone(true);
                }}
                className="flex flex-col sm:flex-row gap-3 w-full"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("placeholder")}
                  className="flex-grow px-6 py-4 rounded-full focus:outline-none focus:ring-4 focus:ring-white/30 bg-white text-dark shadow-inner placeholder-gray-400"
                />
                <button
                  type="submit"
                  className="bg-dark hover:bg-gray-800 text-white font-bold py-4 px-8 rounded-full shadow-lg transition whitespace-nowrap"
                >
                  {t("submit")}
                </button>
              </form>
            )}
            <p className="text-white/60 text-xs mt-3 text-center lg:text-start rtl:lg:text-end">
              <i className="fa-solid fa-lock me-1 rtl:me-0 rtl:ms-1"></i> {t("secure")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
