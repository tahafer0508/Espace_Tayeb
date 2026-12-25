"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ORDER_STATUSES,
  STATUS_LABELS,
  STATUS_STYLES,
  STATUS_ICONS,
  type OrderStatus,
} from "@/lib/domain/order-status";

export type PanelOrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  totalTtc: number;
  createdAt: string;
  exportedAt: string | null;
  customer: { name: string; phone: string; address: string | null; city: string | null };
  items: Array<{
    code: string;
    name: string;
    family: string;
    quantity: number;
    priceUnit: number;
    totalLine: number;
    promo: boolean;
  }>;
};

type Props = {
  rows: PanelOrderRow[];
  statusCounts: Record<string, number>;
  totalOrders: number;
  activeStatus: string;
  activeQuery: string | undefined;
  highlightRef: string | undefined;
};

export function OrdersPanel({
  rows,
  statusCounts,
  totalOrders,
  activeStatus,
  activeQuery,
  highlightRef,
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(activeQuery ?? "");
  const [expanded, setExpanded] = useState<string | null>(highlightRef ? rows.find((r) => r.orderNumber === highlightRef)?.id ?? null : null);
  const [flash, setFlash] = useState<string | null>(null);

  function filterLink(status: string) {
    const params = new URLSearchParams();
    if (status !== "ALL") params.set("status", status);
    if (query.trim()) params.set("q", query.trim());
    const qs = params.toString();
    return `/admin/commandes${qs ? `?${qs}` : ""}`;
  }

  async function changeStatus(id: string, status: OrderStatus) {
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setFlash("ok");
      setTimeout(() => setFlash(null), 2000);
      // Re-render the server page so counts and row statuses stay in sync.
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Impossible de changer le statut.");
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark">Commandes</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {totalOrders} commande{totalOrders > 1 ? "s" : ""} au total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={`/api/admin/export-orders${activeStatus !== "ALL" ? `?status=${activeStatus}` : ""}`}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-bold px-4 py-2.5 rounded-full transition"
          >
            <i className="fa-solid fa-file-excel"></i> Exporter Excel
          </a>
        </div>
      </div>

      {flash && (
        <div className="bg-green-50 border border-green-200 text-green-800 text-sm font-medium rounded-xl px-4 py-3 mb-4 flex items-center gap-2">
          <i className="fa-solid fa-check"></i> Statut mis à jour.
        </div>
      )}

      {/* Filters */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center">
          <form className="relative flex-1">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher : client, téléphone, n° de commande…"
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm transition"
            />
          </form>
          <form
            action={filterLink(activeStatus)}
            method="get"
            className="flex items-center gap-2"
          >
            <select
              name="status"
              defaultValue={activeStatus}
              onChange={(e) => (e.target.value === "ALL" ? e.currentTarget.form?.submit() : undefined)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium focus:border-primary outline-none"
            >
              <option value="ALL">Tous les statuts</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABELS[s]}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-dark text-white text-sm font-bold hover:opacity-90 transition"
            >
              Filtrer
            </button>
          </form>
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar">
          <StatusTab
            active={activeStatus === "ALL"}
            label="Toutes"
            count={totalOrders}
            href={filterLink("ALL")}
          />
          {ORDER_STATUSES.map((s) => (
            <StatusTab
              key={s}
              active={activeStatus === s}
              label={STATUS_LABELS[s]}
              count={statusCounts[s] ?? 0}
              href={filterLink(s)}
            />
          ))}
        </div>
      </div>

      {/* Orders list */}
      {rows.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center">
          <i className="fa-solid fa-inbox text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500 font-medium">
            {activeQuery ? "Aucune commande ne correspond à votre recherche." : "Aucune commande dans cette liste pour le moment."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              expanded={expanded === o.id}
              highlighted={highlightRef === o.orderNumber}
              onToggle={() => setExpanded((e) => (e === o.id ? null : o.id))}
              onStatus={(s) => changeStatus(o.id, s)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function StatusTab({
  active,
  label,
  count,
  href,
}: {
  active: boolean;
  label: string;
  count: number;
  href: string;
}) {
  return (
    <a
      href={href}
      className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition ${
        active ? "bg-primary text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
      }`}
    >
      {label}
      <span className={`text-xs ${active ? "bg-white/20" : "bg-white"} rounded-full px-2 py-0.5`}>
        {count}
      </span>
    </a>
  );
}

function OrderCard({
  order,
  expanded,
  highlighted,
  onToggle,
  onStatus,
}: {
  order: PanelOrderRow;
  expanded: boolean;
  highlighted: boolean;
  onToggle: () => void;
  onStatus: (s: OrderStatus) => void;
}) {
  const status = order.status as OrderStatus;
  const knownStatus = STATUS_LABELS[status] !== undefined;

  return (
    <div
      className={`bg-white border rounded-2xl shadow-sm overflow-hidden ${
        highlighted ? "border-primary ring-2 ring-primary/20" : "border-gray-100"
      }`}
    >
      {/* Main row */}
      <div className="p-5 flex flex-col md:flex-row md:items-center gap-4">
        <button onClick={onToggle} className="flex-1 min-w-0 text-left">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono font-bold text-dark text-sm">{order.orderNumber}</span>
            {knownStatus ? (
              <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${STATUS_STYLES[status]}`}>
                <i className={`fa-solid ${STATUS_ICONS[status]}`}></i>
                {STATUS_LABELS[status]}
              </span>
            ) : (
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-gray-100 text-gray-600">{order.status}</span>
            )}
            {order.exportedAt && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-500">
                <i className="fa-solid fa-file-excel"></i> Exportée
              </span>
            )}
            <span className="text-xs text-gray-400">
              {new Date(order.createdAt).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" })}
            </span>
          </div>

          <div className="flex items-center gap-3 mt-2 text-sm text-gray-600">
            <span className="font-semibold text-dark">{order.customer.name}</span>
            <span className="font-mono text-xs">{order.customer.phone}</span>
            {(order.customer.city || order.customer.address) && (
              <span className="text-gray-400 truncate max-w-xs">
                {[order.customer.address, order.customer.city].filter(Boolean).join(", ")}
              </span>
            )}
          </div>
        </button>

        <div className="flex items-center gap-4 md:gap-6 shrink-0">
          <div className="text-right">
            <p className="text-lg font-bold text-dark">{order.totalTtc.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} DH</p>
            <p className="text-[11px] text-gray-400 font-medium">
              {order.items.length} article{order.items.length > 1 ? "s" : ""} · à la livraison
            </p>
          </div>

          {/* Status change */}
          <select
            value={status}
            onChange={(e) => onStatus(e.target.value as OrderStatus)}
            className={`px-3 py-2 rounded-xl border text-sm font-bold cursor-pointer outline-none focus:ring-2 focus:ring-primary/20 ${
              knownStatus ? STATUS_STYLES[status] : "bg-gray-100 text-gray-600 border-gray-200"
            }`}
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>

          <button
            onClick={onToggle}
            className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-primary/10 hover:text-primary transition"
            aria-label={expanded ? "Réduire" : "Détail"}
          >
            <i className={`fa-solid fa-chevron-${expanded ? "up" : "down"} text-sm`}></i>
          </button>
        </div>
      </div>

      {/* Detail */}
      {expanded && (
        <div className="border-t border-gray-100 bg-gray-50/60 p-5">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-gray-400">
                <th className="py-2 pr-4">Code</th>
                <th className="py-2 pr-4">Article</th>
                <th className="py-2 pr-4">Famille</th>
                <th className="py-2 pr-4 text-right">Qté</th>
                <th className="py-2 pr-4 text-right">PU TTC</th>
                <th className="py-2 text-right">Ligne</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((it, i) => (
                <tr key={i} className="border-t border-gray-100">
                  <td className="py-2.5 pr-4 font-mono text-xs text-gray-500">{it.code}</td>
                  <td className="py-2.5 pr-4 font-medium text-dark">
                    {it.name}
                    {it.promo && (
                      <span className="ml-2 text-[10px] font-bold text-secondary bg-secondary/10 rounded-full px-2 py-0.5">
                        PROMO
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 text-gray-500">{it.family}</td>
                  <td className="py-2.5 pr-4 text-right font-semibold">{it.quantity}</td>
                  <td className="py-2.5 pr-4 text-right text-gray-600">{it.priceUnit.toFixed(2)}</td>
                  <td className="py-2.5 text-right font-bold">{it.totalLine.toFixed(2)} DH</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-200">
                <td colSpan={5} className="py-3 text-right font-semibold text-gray-500">
                  Total TTC
                </td>
                <td className="py-3 text-right font-bold text-dark">{order.totalTtc.toFixed(2)} DH</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
