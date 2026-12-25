"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Field } from "../AdminForm";
import type { ProductRow } from "@/lib/services/catalog.service";

export type PanelCategory = { id: string; code: string; nameAr: string; nameFr: string };

type Props = {
  rows: ProductRow[];
  total: number;
  page: number;
  pages: number;
  categories: PanelCategory[];
  activeQuery: string | undefined;
  activeFamily: string | undefined;
  activeStock: string | undefined;
  activeSort: "name" | "price_asc" | "price_desc";
};

const STOCK_LABELS: Record<string, string> = {
  IN_STOCK: "En stock",
  OUT_OF_STOCK: "Rupture",
  ON_REQUEST: "Sur demande",
};

const STOCK_STYLES: Record<string, string> = {
  IN_STOCK: "bg-green-100 text-green-700",
  OUT_OF_STOCK: "bg-red-100 text-red-600",
  ON_REQUEST: "bg-amber-100 text-amber-700",
};

type ProductForm = {
  code: string;
  nameAr: string;
  nameFr: string;
  description: string;
  subFamily: string;
  unit: string;
  tvaRate: string;
  priceHt: string;
  priceTtc: string;
  minPriceHt: string;
  minPriceTtc: string;
  image: string;
  isFeatured: boolean;
  stockStatus: string;
  categoryId: string;
};

/** Parse a number input: "" -> undefined (leave as-is / null on create), else number. */
function num(v: string): number | undefined {
  const t = v.trim().replace(",", ".");
  if (t === "") return undefined;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

export function ProductsPanel({
  rows,
  total,
  page,
  pages,
  categories,
  activeQuery,
  activeFamily,
  activeStock,
  activeSort,
}: Props) {
  const router = useRouter();
  const [query, setQuery] = useState(activeQuery ?? "");
  const [flash, setFlash] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  function notify(msg: string, ok = true) {
    setFlash({ ok, msg });
    setTimeout(() => setFlash(null), 4000);
  }

  function filterLink(overrides: {
    q?: string;
    family?: string;
    stock?: string;
    sort?: string;
    page?: number;
  }) {
    const params = new URLSearchParams();
    const q = overrides.q !== undefined ? overrides.q : activeQuery;
    const family = overrides.family !== undefined ? overrides.family : activeFamily;
    const stock = overrides.stock !== undefined ? overrides.stock : activeStock;
    const sort = overrides.sort !== undefined ? overrides.sort : activeSort;
    const p = overrides.page ?? page;
    if (q) params.set("q", q);
    if (family) params.set("family", family);
    if (stock) params.set("stock", stock);
    if (sort !== "name") params.set("sort", sort);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return `/admin/produits${qs ? `?${qs}` : ""}`;
  }

  async function createProduct(form: ProductForm) {
    const body = {
      code: form.code,
      nameAr: form.nameAr,
      // The Zod schemas accept strings or "" (never null); the API normalizes "" to null.
      nameFr: form.nameFr,
      description: form.description,
      subFamily: form.subFamily,
      unit: form.unit,
      tvaRate: num(form.tvaRate) ?? 20,
      priceHt: num(form.priceHt) ?? null,
      priceTtc: num(form.priceTtc) ?? null,
      minPriceHt: num(form.minPriceHt) ?? null,
      minPriceTtc: num(form.minPriceTtc) ?? null,
      image: form.image || null,
      isFeatured: form.isFeatured,
      stockStatus: form.stockStatus,
      categoryId: form.categoryId,
    };
    // NaN guard (a typed-out number like "abc" reaches here as NaN).
    for (const k of ["tvaRate", "priceHt", "priceTtc", "minPriceHt", "minPriceTtc"]) {
      if (Number.isNaN((body as Record<string, unknown>)[k])) {
        throw new Error(`Chiffre invalide dans le champ « ${k} ».`);
      }
    }
    const res = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setShowCreate(false);
      notify("Produit créé.");
      router.refresh();
    } else {
      // Inline error in the create form.
      throw new Error(data.error ?? "Impossible de créer le produit.");
    }
  }

  async function updateProduct(row: ProductRow, form: ProductForm) {
    const body: Record<string, unknown> = {};
    if (form.nameAr) body.nameAr = form.nameAr;
    body.nameFr = form.nameFr;
    body.description = form.description;
    body.subFamily = form.subFamily;
    body.unit = form.unit;
    body.tvaRate = num(form.tvaRate) ?? 20;
    body.priceHt = num(form.priceHt);
    body.priceTtc = num(form.priceTtc);
    body.minPriceHt = num(form.minPriceHt);
    body.minPriceTtc = num(form.minPriceTtc);
    body.image = form.image;
    body.isFeatured = form.isFeatured;
    body.stockStatus = form.stockStatus;
    body.categoryId = form.categoryId;
    // `code` is intentionally not sent (immutable on the server).

    // Reject an invalid number instead of silently clearing the field.
    for (const k of ["tvaRate", "priceHt", "priceTtc", "minPriceHt", "minPriceTtc"]) {
      if (body[k] === undefined) delete body[k];
      else if (Number.isNaN(body[k] as number)) {
        notify(`Chiffre invalide dans le champ « ${k} »`, false);
        return;
      }
    }

    const res = await fetch(`/api/admin/products/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setEditing(null);
      notify("Produit mis à jour.");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      notify(data.error ?? "Impossible de mettre à jour le produit.", false);
    }
  }

  async function deleteProduct(row: ProductRow) {
    if (!confirm(`Supprimer le produit « ${row.code} » ?`)) return;
    const res = await fetch(`/api/admin/products/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Produit supprimé.");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      notify(data.error ?? "Impossible de supprimer le produit.", false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark">Produits</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {total} produit{total > 1 ? "s" : ""}
            {activeStock ? ` · ${STOCK_LABELS[activeStock] ?? activeStock}` : ""}
          </p>
        </div>
        <button
          onClick={() => setShowCreate((s) => !s)}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-bold px-4 py-2.5 rounded-full transition"
        >
          <i className={`fa-solid ${showCreate ? "fa-xmark" : "fa-plus"}`}></i>
          {showCreate ? "Fermer" : "Nouveau produit"}
        </button>
      </div>

      {flash && (
        <div
          className={`border text-sm font-medium rounded-xl px-4 py-3 mb-4 flex items-center gap-2 ${
            flash.ok
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <i className={`fa-solid ${flash.ok ? "fa-check" : "fa-triangle-exclamation"}`}></i>
          {flash.msg}
        </div>
      )}

      {/* Create form */}
      {showCreate && (
        <ProductCreateForm
          categories={categories}
          onCancel={() => setShowCreate(false)}
          onCreate={createProduct}
        />
      )}

      {/* Filters */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-6 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-center">
          <div className="relative flex-1">
            <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher : code, nom, famille, sous-famille…"
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm transition"
            />
          </div>
          <form
            action={filterLink({ q: query.trim() })}
            method="get"
            className="flex flex-wrap items-center gap-2"
          >
            <select
              name="family"
              defaultValue={activeFamily ?? ""}
              className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium focus:border-primary outline-none"
            >
              <option value="">Toutes les familles</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameFr}
                </option>
              ))}
            </select>
            <select
              name="stock"
              defaultValue={activeStock ?? ""}
              className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium focus:border-primary outline-none"
            >
              <option value="">Tous les stocks</option>
              <option value="IN_STOCK">En stock</option>
              <option value="OUT_OF_STOCK">Rupture</option>
              <option value="ON_REQUEST">Sur demande</option>
            </select>
            <select
              name="sort"
              defaultValue={activeSort}
              className="px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium focus:border-primary outline-none"
            >
              <option value="name">Trier : nom</option>
              <option value="price_asc">Prix croissant</option>
              <option value="price_desc">Prix décroissant</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-dark text-white text-sm font-bold hover:opacity-90 transition"
            >
              Filtrer
            </button>
          </form>
        </div>
      </div>

      {/* Products list */}
      {rows.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center">
          <i className="fa-solid fa-inbox text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500 font-medium">Aucun produit ne correspond à ces critères.</p>
        </div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wide text-gray-400 border-b border-gray-100">
                <th className="py-3 px-4">Produit</th>
                <th className="py-3 px-4">Famille</th>
                <th className="py-3 px-4 text-right">TVA</th>
                <th className="py-3 px-4 text-right">Prix HT</th>
                <th className="py-3 px-4 text-right">Prix TTC</th>
                <th className="py-3 px-4">Stock</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <ProductRowCard
                  key={p.id}
                  row={p}
                  categories={categories}
                  editing={editing === p.id}
                  onEdit={() => setEditing(editing === p.id ? null : p.id)}
                  onUpdate={(form) => updateProduct(p, form)}
                  onDelete={() => deleteProduct(p)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          {page > 1 && (
            <a
              href={filterLink({ page: page - 1 })}
              className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:border-primary hover:text-primary transition"
            >
              <i className="fa-solid fa-chevron-left text-sm"></i>
            </a>
          )}
          <span className="text-sm text-gray-500 font-medium px-3">
            Page {page} / {pages}
          </span>
          {page < pages && (
            <a
              href={filterLink({ page: page + 1 })}
              className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:border-primary hover:text-primary transition"
            >
              <i className="fa-solid fa-chevron-right text-sm"></i>
            </a>
          )}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function price(v: string | null): string {
  return v == null ? "—" : `${Number(v).toLocaleString("fr-FR", { minimumFractionDigits: 2 })} DH`;
}

function ProductRowCard({
  row,
  categories,
  editing,
  onEdit,
  onUpdate,
  onDelete,
}: {
  row: ProductRow;
  categories: PanelCategory[];
  editing: boolean;
  onEdit: () => void;
  onUpdate: (form: ProductForm) => void;
  onDelete: () => void;
}) {
  const [form, setForm] = useState<ProductForm | null>(null);

  function startEdit() {
    setForm({
      code: row.code,
      nameAr: row.nameAr,
      nameFr: row.nameFr ?? "",
      description: row.description ?? "",
      subFamily: row.subFamily ?? "",
      unit: row.unit ?? "",
      tvaRate: row.tvaRate,
      priceHt: row.priceHt ?? "",
      priceTtc: row.priceTtc ?? "",
      minPriceHt: row.minPriceHt ?? "",
      minPriceTtc: row.minPriceTtc ?? "",
      image: row.image ?? "",
      isFeatured: row.isFeatured,
      stockStatus: row.stockStatus,
      categoryId: row.categoryId,
    });
    onEdit();
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    onUpdate(form);
  }

  return (
    <>
      <tr className="border-b border-gray-50 hover:bg-gray-50/60 align-top">
        <td className="py-3.5 px-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
              {row.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={row.image} alt={row.nameAr} className="w-full h-full object-cover" />
              ) : (
                <i className="fa-solid fa-box text-xl text-gray-300"></i>
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono font-bold text-dark text-xs">{row.code}</span>
                {row.isFeatured && (
                  <span className="text-[10px] font-bold text-secondary bg-secondary/10 rounded-full px-2 py-0.5">
                    <i className="fa-solid fa-star mr-0.5"></i>METTOIR
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-dark truncate max-w-xs mt-0.5">
                <span dir="rtl">{row.nameAr}</span>
              </p>
              {row.nameFr && <p className="text-xs text-gray-400 truncate max-w-xs">{row.nameFr}</p>}
              {row.unit && <p className="text-[11px] text-gray-400">Unité : {row.unit}</p>}
            </div>
          </div>

          {/* Live promo (if an active promotion changes the price) */}
          {row.promo && row.effectiveTtc != null && (
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="text-[10px] font-bold text-secondary bg-secondary/10 rounded-full px-2 py-0.5">
                PROMO
              </span>
              <span className="text-gray-400 line-through">
                {price(row.baseTtc == null ? null : String(row.baseTtc))}
              </span>
              <span className="font-bold text-secondary">
                {row.effectiveTtc.toLocaleString("fr-FR", { minimumFractionDigits: 2 })} DH
                {row.discountPct != null ? ` (−${row.discountPct}%)` : ""}
              </span>
            </div>
          )}

          {row.minPriceTtc && (
            <p className="text-[11px] text-gray-400 mt-1">
              Prix min. TTC : {price(row.minPriceTtc)} · Prix min. HT : {price(row.minPriceHt)}
            </p>
          )}
        </td>
        <td className="py-3.5 px-4 text-gray-500">{row.category.nameFr}</td>
        <td className="py-3.5 px-4 text-right font-mono text-xs text-gray-500">
          {Number(row.tvaRate)}%
        </td>
        <td className="py-3.5 px-4 text-right text-gray-600">{price(row.priceHt)}</td>
        <td className="py-3.5 px-4 text-right font-bold text-dark">{price(row.priceTtc)}</td>
        <td className="py-3.5 px-4">
          <span
            className={`inline-flex text-[11px] font-bold px-2.5 py-1 rounded-full ${
              STOCK_STYLES[row.stockStatus] ?? "bg-gray-100 text-gray-600"
            }`}
          >
            {STOCK_LABELS[row.stockStatus] ?? row.stockStatus}
          </span>
        </td>
        <td className="py-3.5 px-4 text-right">
          <div className="inline-flex items-center gap-2">
            <button
              onClick={startEdit}
              className="w-9 h-9 rounded-xl bg-gray-100 text-gray-600 hover:bg-primary/10 hover:text-primary transition"
              aria-label="Modifier"
            >
              <i className="fa-solid fa-pen text-sm"></i>
            </button>
            <button
              onClick={onDelete}
              className="w-9 h-9 rounded-xl bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500 transition"
              aria-label="Supprimer"
            >
              <i className="fa-solid fa-trash text-sm"></i>
            </button>
          </div>
        </td>
      </tr>

      {/* Inline edit form */}
      {editing && form && (
        <tr>
          <td colSpan={7} className="bg-gray-50/80 py-5 px-6">
            <form onSubmit={submit}>
              <ProductFormFields form={form} setForm={setForm} categories={categories} showCode={false} />
              <div className="flex items-center gap-2 mt-5">
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-dark transition"
                >
                  <i className="fa-solid fa-check mr-1.5"></i>Enregistrer
                </button>
                <button
                  type="button"
                  onClick={onEdit}
                  className="px-4 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition"
                >
                  Annuler
                </button>
              </div>
            </form>
          </td>
        </tr>
      )}
    </>
  );
}

function ProductFormFields({
  form,
  setForm,
  categories,
  showCode,
}: {
  form: ProductForm;
  setForm: (f: ProductForm) => void;
  categories: PanelCategory[];
  showCode: boolean;
}) {
  const set = (k: keyof ProductForm, v: string | boolean) =>
    setForm({ ...form, [k]: v });

  return (
    <div className="grid md:grid-cols-3 gap-4">
      {showCode && (
        <Field label="Code (unique)" hint="Clé naturelle — utilisée par l'import Excel.">
          <input
            value={form.code}
            onChange={(e) => set("code", e.target.value)}
            placeholder="Ar00254"
            required
            className="input-admin"
          />
        </Field>
      )}
      <Field label="Nom (arabe)">
        <input
          dir="rtl"
          value={form.nameAr}
          onChange={(e) => set("nameAr", e.target.value)}
          required
          className="input-admin"
        />
      </Field>
      <Field label="Nom (français)" hint="Optionnel — le nom arabe sert de repli.">
        <input
          value={form.nameFr}
          onChange={(e) => set("nameFr", e.target.value)}
          className="input-admin"
        />
      </Field>

      <Field label="Famille">
        <select
          value={form.categoryId}
          onChange={(e) => set("categoryId", e.target.value)}
          required
          className="input-admin"
        >
          <option value="" disabled>
            Choisir…
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nameFr}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Sous-famille">
        <input
          value={form.subFamily}
          onChange={(e) => set("subFamily", e.target.value)}
          className="input-admin"
        />
      </Field>
      <Field label="Unité" hint="Kg, Litre, Unité…">
        <input
          value={form.unit}
          onChange={(e) => set("unit", e.target.value)}
          className="input-admin"
        />
      </Field>

      <Field label="TVA (%)">
        <input
          type="number"
          min={0}
          max={100}
          step={0.01}
          value={form.tvaRate}
          onChange={(e) => set("tvaRate", e.target.value)}
          className="input-admin"
        />
      </Field>
      <Field label="Prix de vente HT">
        <input
          type="number"
          min={0}
          step={0.01}
          value={form.priceHt}
          onChange={(e) => set("priceHt", e.target.value)}
          placeholder="Vide = sur demande"
          className="input-admin"
        />
      </Field>
      <Field label="Prix de vente TTC">
        <input
          type="number"
          min={0}
          step={0.01}
          value={form.priceTtc}
          onChange={(e) => set("priceTtc", e.target.value)}
          placeholder="Vide = sur demande"
          className="input-admin"
        />
      </Field>

      <Field label="Prix minimum HT (gros)">
        <input
          type="number"
          min={0}
          step={0.01}
          value={form.minPriceHt}
          onChange={(e) => set("minPriceHt", e.target.value)}
          className="input-admin"
        />
      </Field>
      <Field label="Prix minimum TTC (gros)">
        <input
          type="number"
          min={0}
          step={0.01}
          value={form.minPriceTtc}
          onChange={(e) => set("minPriceTtc", e.target.value)}
          className="input-admin"
        />
      </Field>
      <Field label="Statut de stock">
        <select
          value={form.stockStatus}
          onChange={(e) => set("stockStatus", e.target.value)}
          className="input-admin"
        >
          <option value="IN_STOCK">En stock</option>
          <option value="OUT_OF_STOCK">Rupture</option>
          <option value="ON_REQUEST">Sur demande</option>
        </select>
      </Field>

      <Field label="Image (URL)">
        <input
          value={form.image}
          onChange={(e) => set("image", e.target.value)}
          placeholder="https://… (optionnel)"
          className="input-admin"
        />
      </Field>
      <Field label="Description">
        <textarea
          value={form.description}
          onChange={(e) => set("description", e.target.value)}
          rows={2}
          className="input-admin resize-none"
        />
      </Field>
      <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-gray-600 cursor-pointer">
        <input
          type="checkbox"
          checked={form.isFeatured}
          onChange={(e) => set("isFeatured", e.target.checked)}
          className="w-4 h-4 accent-primary"
        />
        Mettre en avant sur le site
      </label>
    </div>
  );
}

function ProductCreateForm({
  categories,
  onCancel,
  onCreate,
}: {
  categories: PanelCategory[];
  onCancel: () => void;
  onCreate: (form: ProductForm) => Promise<void>;
}) {
  const [form, setForm] = useState<ProductForm>({
    code: "",
    nameAr: "",
    nameFr: "",
    description: "",
    subFamily: "",
    unit: "",
    tvaRate: "20",
    priceHt: "",
    priceTtc: "",
    minPriceHt: "",
    minPriceTtc: "",
    image: "",
    isFeatured: false,
    stockStatus: "IN_STOCK",
    categoryId: categories.length === 1 ? categories[0].id : "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onCreate(form);
    } catch (err) {
      setError(String((err as Error).message));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="bg-white border border-primary/20 rounded-2xl p-5 mb-6 shadow-sm">
      <h2 className="text-lg font-bold text-dark mb-4">
        <i className="fa-solid fa-box-open mr-2 text-primary"></i>Nouveau produit
      </h2>
      <ProductFormFields form={form} setForm={setForm} categories={categories} showCode />
      {error && (
        <p className="text-sm text-red-600 font-medium mt-3">
          <i className="fa-solid fa-triangle-exclamation mr-1"></i>
          {error}
        </p>
      )}
      <div className="flex items-center gap-2 mt-5">
        <button
          type="submit"
          disabled={busy}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-dark transition disabled:opacity-50"
        >
          <i className="fa-solid fa-plus mr-1.5"></i>{busy ? "Création…" : "Créer le produit"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-100 transition"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
