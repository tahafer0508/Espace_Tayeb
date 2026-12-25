"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { useCart, formatMAD } from "./CartProvider";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations("cart");
  const locale = useLocale();
  const { items, subtotal, hasOnRequest, count, setQty, remove } = useCart();
  const [show, setShow] = useState(open);

  useEffect(() => setShow(open), [open]);

  if (!open && !show) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-[60] bg-black/40 transition-opacity ${
          show ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => {
          setShow(false);
          setTimeout(onClose, 200);
        }}
      />
      {/* Drawer */}
      <aside
        className={`fixed top-0 bottom-0 z-[70] w-full max-w-md bg-white shadow-2xl transition-transform duration-300 flex flex-col ${
          locale === "ar" ? "left-0" : "right-0"
        } ${show ? "translate-x-0" : locale === "ar" ? "-translate-x-full" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-xl font-bold text-dark flex items-center gap-2">
            <i className="fa-solid fa-cart-shopping text-primary"></i> {t("title")}
            <span className="text-sm text-gray-400 font-normal">({count})</span>
          </h2>
          <button
            onClick={() => {
              setShow(false);
              setTimeout(onClose, 200);
            }}
            className="w-9 h-9 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 transition"
            aria-label="Close"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-3xl text-gray-300">
              <i className="fa-solid fa-cart-shopping"></i>
            </div>
            <div>
              <p className="font-bold text-dark text-lg">{t("empty")}</p>
              <p className="text-sm text-gray-500 mt-1">{t("emptyDesc")}</p>
            </div>
            <Link
              href="/catalogue"
              onClick={onClose}
              className="bg-primary hover:bg-primaryDark text-white font-bold py-3 px-6 rounded-full transition"
            >
              {t("browse")}
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-3 border border-gray-100 rounded-2xl p-3 bg-gray-50"
                >
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-200 shrink-0">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl text-gray-300">
                        <i className="fa-solid fa-box"></i>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-dark text-sm line-clamp-2">{item.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {item.code}
                      {item.unit ? ` · ${item.unit}` : ""}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setQty(item.productId, item.quantity - 1)}
                          className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-sm"
                        >
                          −
                        </button>
                        <span className="w-5 text-center font-bold text-sm">{item.quantity}</span>
                        <button
                          onClick={() => setQty(item.productId, item.quantity + 1)}
                          className="w-7 h-7 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-sm"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-black text-dark text-sm">
                        {formatMAD(item.priceUnit, locale)}
                        {item.unit ? <span className="text-[10px] font-medium text-gray-400"> / {item.unit}</span> : ""}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => remove(item.productId)}
                    className="text-gray-400 hover:text-red-500 transition self-start"
                    title={t("remove")}
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 p-5 space-y-4">
              <div className="flex items-center justify-between text-lg">
                <span className="font-bold text-dark">{t("subtotal")}</span>
                <span className="font-black text-primary text-xl">
                  {formatMAD(subtotal, locale)}{" "}
                  <span className="text-sm font-medium">DH</span>
                </span>
              </div>
              {hasOnRequest && (
                <p className="text-xs text-secondary bg-orange-50 rounded-lg p-2">
                  <i className="fa-solid fa-circle-info me-2"></i>
                  Un article a un prix sur demande — contactez-nous pour finaliser le total.
                </p>
              )}
              <Link
                href="/commande"
                onClick={onClose}
                className="block w-full text-center bg-primary hover:bg-primaryDark text-white font-bold py-3.5 rounded-full transition shadow-lg"
              >
                {t("proceed")} <i className="fa-solid fa-arrow-right ms-2 rtl:hidden"></i>
                <i className="fa-solid fa-arrow-left me-2 ltr:hidden"></i>
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
