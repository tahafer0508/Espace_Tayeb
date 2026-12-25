"use client";

import React, { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export type OrderLabels = Record<
  string,
  string
>; // PENDING | PREPARING | SHIPPED | DELIVERED | CANCELLED -> label

type Item = {
  code: string;
  name: string;
  image: string | null;
  quantity: number;
  priceUnit: number;
  totalLine: number;
  promoApplied: boolean;
};

type OrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  totalTtc: number;
  createdAt: string;
  items: Item[];
};

const STEPS = ["PENDING", "PREPARING", "SHIPPED", "DELIVERED"] as const;

const STATUS_COLORS: Record<string, string> = {
  PENDING: "bg-amber-500",
  PREPARING: "bg-blue-500",
  SHIPPED: "bg-violet-500",
  DELIVERED: "bg-green-500",
  CANCELLED: "bg-red-500",
};

export function MyOrdersPanel({ labels }: { labels: Record<string, string> }) {
  const t = useTranslations("account");
  const [orders, setOrders] = useState<OrderRow[] | null>(null);
  const [unauth, setUnauth] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/account/orders");
        if (res.status === 401) {
          if (!cancelled) setUnauth(true);
          return;
        }
        const data = (await res.json()) as OrderRow[];
        if (!cancelled) setOrders(data);
      } catch {
        if (!cancelled) setUnauth(true);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (unauth) {
    return (
      <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center">
        <i className="fa-solid fa-lock text-4xl text-gray-300 mb-4"></i>
        <p className="text-gray-500 font-medium mb-6">{t("errNoAccount")}</p>
        <Link
          href="/compte/connexion"
          className="inline-block bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-full transition"
        >
          {t("login")}
        </Link>
      </div>
    );
  }

  if (!orders) {
    return (
      <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center">
        <i className="fa-solid fa-spinner fa-spin text-3xl text-primary mb-4"></i>
        <p className="text-gray-500">{t("loading")}</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-gray-100 flex items-center justify-center text-3xl text-gray-300 mb-4">
          <i className="fa-solid fa-inbox"></i>
        </div>
        <p className="text-gray-500 font-medium mb-6">{t("emptyOrders")}</p>
        <Link
          href="/catalogue"
          className="inline-block bg-primary hover:bg-primary-dark text-white font-bold py-3 px-6 rounded-full transition"
        >
          {t("viewCatalog")}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {orders.map((o) => (
        <OrderCard
          key={o.id}
          order={o}
          labels={labels}
          open={open === o.id}
          onToggle={() => setOpen((cur) => (cur === o.id ? null : o.id))}
        />
      ))}
    </div>
  );
}

function OrderCard({
  order,
  labels,
  open,
  onToggle,
}: {
  order: OrderRow;
  labels: OrderLabels;
  open: boolean;
  onToggle: () => void;
}) {
  const cancelled = order.status === "CANCELLED";
  const stepIndex = cancelled ? -1 : STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      {/* Summary row */}
      <button
        onClick={onToggle}
        className="w-full text-left p-5 md:p-6 flex flex-col md:flex-row md:items-center gap-4"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono font-bold text-dark">{order.orderNumber}</span>
            <StatusBadge status={order.status} labels={labels} />
            <span className="text-xs text-gray-400">
              {new Date(order.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
            </span>
          </div>

          {/* Progress tracker */}
          <div className="mt-4">
            {cancelled ? (
              <div className="flex items-center gap-2 text-red-600 font-semibold text-sm">
                <i className="fa-solid fa-ban"></i> {labels.CANCELLED}
              </div>
            ) : (
              <ol className="flex items-center w-full max-w-md">
                {STEPS.map((step, i) => {
                  const reached = i <= stepIndex;
                  const isLast = i === STEPS.length - 1;
                  return (
                    <li key={step} className="flex items-center flex-1 last:flex-none">
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold transition ${
                            reached
                              ? `${STATUS_COLORS[step]} text-white shadow-sm`
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          {reached ? <i className="fa-solid fa-check"></i> : i + 1}
                        </div>
                        <span
                          className={`mt-1.5 text-[10px] font-semibold text-center leading-tight ${
                            reached ? "text-dark" : "text-gray-400"
                          }`}
                        >
                          {labels[step]}
                        </span>
                      </div>
                      {!isLast && (
                        <div
                          className={`flex-1 h-0.5 mx-1.5 mb-4 ${
                            i < stepIndex ? "bg-primary" : "bg-gray-200"
                          }`}
                        />
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4 md:gap-6 shrink-0">
          <div className="text-right">
            <p className="text-lg font-black text-dark">
              {order.totalTtc.toFixed(2)} <span className="text-sm font-semibold text-gray-400">DH</span>
            </p>
            <p className="text-[11px] text-gray-400 font-medium">
              {order.items.length} {`article${order.items.length > 1 ? "s" : ""}`}
            </p>
          </div>
          <span
            className={`w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 transition ${
              open ? "rotate-180" : ""
            }`}
          >
            <i className="fa-solid fa-chevron-down text-sm"></i>
          </span>
        </div>
      </button>

      {/* Items */}
      {open && (
        <div className="border-t border-gray-100 bg-gray-50/60 p-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {order.items.map((it, i) => (
              <div key={i} className="flex items-center gap-3 bg-white border border-gray-100 rounded-xl p-3">
                <div className="w-12 h-12 rounded-lg bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
                  {it.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={it.image} alt={it.name} className="w-full h-full object-cover" />
                  ) : (
                    <i className="fa-solid fa-box text-gray-300"></i>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-dark truncate">{it.name}</p>
                  <p className="text-xs text-gray-400">
                    {it.code} · x{it.quantity}
                    {it.promoApplied && (
                      <span className="ml-2 text-[10px] font-bold text-secondary bg-secondary/10 rounded-full px-2 py-0.5">
                        PROMO
                      </span>
                    )}
                  </p>
                </div>
                <p className="text-sm font-bold text-dark shrink-0">{it.totalLine.toFixed(2)}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status, labels }: { status: string; labels: Record<string, string> }) {
  const known = labels[status];
  const tone =
    status === "CANCELLED"
      ? "bg-red-100 text-red-700"
      : status === "DELIVERED"
        ? "bg-green-100 text-green-700"
        : status === "SHIPPED"
          ? "bg-violet-100 text-violet-700"
          : status === "PREPARING"
            ? "bg-blue-100 text-blue-700"
            : "bg-amber-100 text-amber-700";
  return (
    <span className={`text-xs font-bold px-3 py-1 rounded-full ${tone}`}>
      {known ?? status}
    </span>
  );
}
