"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import type { Category } from "@prisma/client";

export function CatalogFilters({
  categories,
}: {
  categories: Category[];
}) {
  const t = useTranslations("catalog");
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const activeCat = searchParams.get("cat") ?? "";
  const sort = searchParams.get("sort") ?? "";

  useEffect(() => setQ(searchParams.get("q") ?? ""), [searchParams]);

  const base = `${pathname}`;
  function setParam(key: string, value: string) {
    const p = new URLSearchParams(searchParams.toString());
    if (value) p.set(key, value);
    else p.delete(key);
    p.delete("page");
    window.location.href = `${base}?${p.toString()}`;
  }

  const catName = (c: Category) => (locale === "fr" ? c.nameFr : c.nameAr);

  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="relative">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && setParam("q", q.trim())}
          placeholder={t("search")}
          className="w-full py-3 px-5 rounded-full border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm"
        />
        <button
          onClick={() => setParam("q", q.trim())}
          className="absolute top-0 bottom-0 end-0 flex items-center px-5 bg-primary text-white rounded-full text-sm font-bold hover:bg-primaryDark transition"
        >
          <i className="fa-solid fa-search"></i>
        </button>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setParam("cat", "")}
          className={`px-4 py-2 rounded-full text-sm font-medium transition ${
            !activeCat ? "bg-primary text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          {t("all")}
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setParam("cat", c.slug)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition ${
              activeCat === c.slug ? "bg-primary text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {catName(c)}
          </button>
        ))}
      </div>

      {/* Sort */}
      <div className="flex items-center gap-3 text-sm">
        <span className="text-gray-500 font-medium">{t("sortBy")}</span>
        <select
          value={sort}
          onChange={(e) => setParam("sort", e.target.value)}
          className="border border-gray-200 rounded-full px-4 py-2 text-sm font-medium text-dark focus:border-primary outline-none bg-white"
        >
          <option value="">{t("sortName")}</option>
          <option value="price_asc">{t("sortPriceAsc")}</option>
          <option value="price_desc">{t("sortPriceDesc")}</option>
        </select>
      </div>
    </div>
  );
}
