"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useCart, formatMAD } from "@/components/cart/CartProvider";
import type { ProductRow } from "@/lib/services/catalog.service";

type Props = {
  product: ProductRow;
  showBadge?: boolean;
};

function nameOf(product: ProductRow, locale: string): string {
  // nameFr falls back to nameAr (explicit fallback per spec)
  return locale === "fr" ? product.nameFr || product.nameAr : product.nameAr;
}

function catName(product: ProductRow, locale: string): string {
  return locale === "fr" ? product.category.nameFr : product.category.nameAr;
}

export function ProductCard({ product, showBadge = true }: Props) {
  const t = useTranslations("common");
  const locale = useLocale();
  const { add } = useCart();
  const [added, setAdded] = React.useState(false);

  const name = nameOf(product, locale);
  const cat = catName(product, locale);

  const badge =
    product.promo != null
      ? { label: t("promo"), cls: "bg-secondary text-white" }
      : product.isFeatured
        ? { label: t("newArrival"), cls: "bg-primary text-white" }
        : { label: t("wholesale"), cls: "bg-blue-600 text-white" };

  const hasPrice = product.effectiveTtc != null;
  const isDiscounted = product.baseTtc != null && product.effectiveTtc != null && product.effectiveTtc < product.baseTtc;

  const onAdd = () => {
    add(
      {
        productId: product.id,
        code: product.code,
        name,
        unit: product.unit,
        image: product.image,
        priceUnit: product.effectiveTtc,
        onRequest: !hasPrice,
        promoApplied: Boolean(product.promo),
      },
      1
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl hover:border-primary/20 transition-all duration-300 group flex flex-col">
      {/* Image */}
      <div className="relative h-52 md:h-56 overflow-hidden bg-gray-50 flex items-center justify-center p-4">
        {showBadge && badge && (
          <div className="absolute top-4 left-4 rtl:right-4 rtl:left-auto z-10">
            <span className={`${badge.cls} text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md tracking-wide`}>
              {badge.label}
            </span>
          </div>
        )}

        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.image}
            alt={name}
            className="w-full h-full object-contain rounded-xl group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
            <i className="fa-solid fa-box text-5xl mb-3"></i>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">{cat}</span>
          </div>
        )}

        {/* Hover actions */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3 backdrop-blur-[2px] rounded-3xl">
          <button
            onClick={onAdd}
            className={`w-12 h-12 rounded-full flex items-center justify-center transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 shadow-xl text-lg ${
              added ? "bg-primary text-white" : "bg-white text-dark hover:bg-primary hover:text-white"
            }`}
            title={t("addToCart")}
          >
            <i className={`fa-solid ${added ? "fa-check" : "fa-cart-plus"}`}></i>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">{cat}</div>
        <h3 className="font-bold text-dark text-base mb-2 line-clamp-2">{name}</h3>
        {product.unit && <div className="text-xs text-gray-400 mb-3">{product.unit}</div>}

        <div className="mt-auto pt-4 border-t border-gray-100">
          {hasPrice ? (
            <div className="flex items-end gap-2 mb-3">
              <span className="text-2xl font-black text-dark">
                {formatMAD(product.effectiveTtc, locale)}{" "}
                <span className="text-lg">
                  <span className="hidden rtl:inline">د.م</span>
                  <span className="rtl:hidden">DH</span>
                </span>
              </span>
              {isDiscounted && (
                <span className="text-sm text-gray-400 line-through mb-1">
                  {formatMAD(product.baseTtc, locale)}
                </span>
              )}
              {product.discountPct != null && (
                <span className="text-xs font-bold text-white bg-secondary rounded-full px-2 py-0.5 mb-1.5">
                  -{product.discountPct}%
                </span>
              )}
            </div>
          ) : (
            <div className="mb-3">
              <span className="text-lg font-bold text-primary">
                <i className="fa-solid fa-circle-question ms-1 rtl:ms-0 rtl:me-1"></i>
                {t("priceOnRequest")}
              </span>
            </div>
          )}
          <div className="text-xs font-bold text-primary flex items-center bg-green-50 w-fit px-2 py-1 rounded-md">
            <i className="fa-solid fa-circle-check me-1.5 rtl:me-0 rtl:ms-1.5"></i>
            {product.stockStatus === "IN_STOCK" ? t("inStock") : t("outOfStock")}
          </div>
        </div>
      </div>
    </div>
  );
}
