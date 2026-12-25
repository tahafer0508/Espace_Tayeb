"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart, formatMAD } from "@/components/cart/CartProvider";

export type CheckoutInitial = {
  name?: string;
  phone?: string;
  city?: string;
  address?: string;
};

export function CheckoutForm({ initial }: { initial?: CheckoutInitial }) {
  const t = useTranslations("command");
  const tAccount = useTranslations("account");
  const { items, subtotal, hasOnRequest, clear } = useCart();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<{ orderNumber: string } | null>(null);

  if (items.length === 0 && !done)
    return <p className="text-center p-10 text-gray-500">{t("yourOrder")} empty.</p>;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    const payload = {
      name: data.name,
      phone: data.phone,
      city: data.city,
      address: data.address,
      notes: data.notes,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    };

    const res = await fetch("/api/order", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (res.ok) {
      clear();
      setDone(result);
    } else {
      alert(result.error);
      setLoading(false);
    }
  }

  if (done)
    return (
      <div className="bg-white border border-gray-100 rounded-3xl p-10 text-center shadow-sm">
        <i className="fa-solid fa-circle-check text-5xl text-primary mb-4"></i>
        <h2 className="text-2xl font-bold text-dark mb-2">{t("confirmationTitle")}</h2>
        <p className="text-gray-500 mb-6">{t("confirmationDesc")}</p>
        <div className="bg-gray-50 p-4 rounded-xl font-bold text-xl text-dark mb-6">
          {t("orderNumber")}: {done.orderNumber}
        </div>
        {initial && (
          <Link
            href="/compte/mes-commandes"
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-full transition"
          >
            <i className="fa-solid fa-box"></i> {tAccount("viewOrders")}
          </Link>
        )}
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="grid md:grid-cols-2 gap-10">
      <div className="space-y-5">
        <h2 className="text-xl font-bold text-dark">{t("yourDetails")}</h2>
        <input
          name="name"
          required
          defaultValue={initial?.name}
          placeholder={t("fullName")}
          className="w-full p-4 rounded-xl border border-gray-200 focus:border-primary outline-none"
        />
        <input
          name="phone"
          required
          defaultValue={initial?.phone}
          placeholder={t("phone")}
          className="w-full p-4 rounded-xl border border-gray-200 focus:border-primary outline-none"
        />
        <input
          name="address"
          required
          defaultValue={initial?.address ?? ""}
          placeholder={t("address")}
          className="w-full p-4 rounded-xl border border-gray-200 focus:border-primary outline-none"
        />
        <input
          name="city"
          defaultValue={initial?.city ?? ""}
          placeholder={t("city")}
          className="w-full p-4 rounded-xl border border-gray-200 focus:border-primary outline-none"
        />
        <textarea
          name="notes"
          rows={3}
          placeholder={t("notes")}
          className="w-full p-4 rounded-xl border border-gray-200 focus:border-primary outline-none"
        />
      </div>
      <div className="space-y-5">
        <h2 className="text-xl font-bold text-dark">{t("orderSummary")}</h2>
        <div className="border border-gray-100 rounded-2xl p-6 bg-gray-50 space-y-2">
          {items.map((i) => (
            <div key={i.productId} className="flex justify-between text-sm text-gray-600">
              <span className="truncate pr-4">
                {i.name} x {i.quantity}
              </span>
              <span className="font-semibold">{formatMAD(i.priceUnit ? i.priceUnit * i.quantity : null)}</span>
            </div>
          ))}
          <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-dark">
            <span>{t("totalTtc")}</span>
            <span>
              {formatMAD(subtotal)} DH
            </span>
          </div>
        </div>
        {hasOnRequest && <p className="text-sm text-secondary font-medium">{t("codDesc")}</p>}
        <button
          disabled={loading}
          className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-4 rounded-full transition disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-circle-check"></i>}
          {loading ? "..." : t("placeOrder")}
        </button>
      </div>
    </form>
  );
}
