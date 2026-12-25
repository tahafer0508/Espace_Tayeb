"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Field } from "../AdminForm";

export type PanelPromoCategory = { id: string; code: string; nameAr: string; nameFr: string };
export type PanelPromoProduct = {
  id: string;
  code: string;
  nameAr: string;
  nameFr: string | null;
  categoryId: string;
  familyName: string;
};
export type PanelPromoRow = {
  id: string;
  titleAr: string;
  titleFr: string;
  description: string | null;
  discountPct: number | null;
  promoPrice: number | null;
  startDate: string;
  endDate: string;
  isActive: boolean;
  image: string | null;
  categoryId: string | null;
  category: PanelPromoCategory | null;
  productIds: string[];
  productCount: number;
};

type Props = {
  rows: PanelPromoRow[];
  categories: PanelPromoCategory[];
  products: PanelPromoProduct[];
};

type PromoForm = {
  titleAr: string;
  titleFr: string;
  description: string;
  discountPct: string;
  promoPrice: string;
  startDate: string; // yyyy-mm-dd
  endDate: string;
  isActive: boolean;
  image: string;
  categoryId: string; // "" = global / no family
  productIds: string[];
};

function toDateInput(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}
function dateFromInput(v: string, endOfDay = false): string {
  const [y, m, d] = v.split("-").map(Number);
  const dt = new Date(y, m - 1, d, endOfDay ? 23 : 0, endOfDay ? 59 : 0, endOfDay ? 59 : 0);
  return dt.toISOString();
}
function num(v: string): number | null {
  const t = v.trim().replace(",", ".");
  if (t === "") return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

function promoBadge(row: PanelPromoRow): string {
  if (row.discountPct != null) return `−${row.discountPct}%`;
  if (row.promoPrice != null) return `${row.promoPrice.toLocaleString("fr-FR")} DH`;
  return "PROMO";
}

export function PromotionsPanel({ rows, categories, products }: Props) {
  const router = useRouter();
  const [flash, setFlash] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const now = Date.now();

  const shown = rows.filter((r) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [r.titleAr, r.titleFr, r.category?.nameFr ?? "", r.category?.code ?? ""]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  function notify(msg: string, ok = true) {
    setFlash({ ok, msg });
    setTimeout(() => setFlash(null), 4000);
  }

  function formFromRow(row: PanelPromoRow): PromoForm {
    return {
      titleAr: row.titleAr,
      titleFr: row.titleFr,
      description: row.description ?? "",
      discountPct: row.discountPct != null ? String(row.discountPct) : "",
      promoPrice: row.promoPrice != null ? String(row.promoPrice) : "",
      startDate: toDateInput(row.startDate),
      endDate: toDateInput(row.endDate),
      isActive: row.isActive,
      image: row.image ?? "",
      categoryId: row.categoryId ?? "",
      productIds: row.productIds,
    };
  }

  function buildBody(form: PromoForm): Record<string, unknown> {
    const discountPct = num(form.discountPct);
    const promoPrice = num(form.promoPrice);
    if (discountPct == null && promoPrice == null) {
      throw new Error("Définissez une remise (%) ou un prix promo.");
    }
    if (Number.isNaN(discountPct as number) || Number.isNaN(promoPrice as number)) {
      throw new Error("Chiffre invalide dans la remise ou le prix promo.");
    }
    return {
      titleAr: form.titleAr,
      titleFr: form.titleFr,
      description: form.description,
      discountPct,
      promoPrice,
      startDate: dateFromInput(form.startDate, false),
      endDate: dateFromInput(form.endDate, true),
      isActive: form.isActive,
      image: form.image,
      categoryId: form.categoryId || null,
      productIds: form.productIds,
    };
  }

  async function createPromo(form: PromoForm) {
    let body: Record<string, unknown>;
    try {
      body = buildBody(form);
    } catch (e) {
      throw e;
    }
    const res = await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setShowCreate(false);
      notify("Promotion créée.");
      router.refresh();
    } else {
      throw new Error(data.error ?? "Impossible de créer la promotion.");
    }
  }

  async function updatePromo(row: PanelPromoRow, form: PromoForm) {
    let body: Record<string, unknown>;
    try {
      body = buildBody(form);
    } catch (e) {
      notify(String((e as Error).message), false);
      return;
    }
    const res = await fetch(`/api/admin/promotions/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setEditing(null);
      notify("Promotion mise à jour.");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      notify(data.error ?? "Impossible de mettre à jour la promotion.", false);
    }
  }

  async function toggleActive(row: PanelPromoRow) {
    const res = await fetch(`/api/admin/promotions/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !row.isActive }),
    });
    if (res.ok) {
      notify(row.isActive ? "Promotion désactivée." : "Promotion activée.");
      router.refresh();
    } else {
      notify("Impossible de changer l'état.", false);
    }
  }

  async function deletePromo(row: PanelPromoRow) {
    if (!confirm(`Supprimer la promotion « ${row.titleFr} » ?`)) return;
    const res = await fetch(`/api/admin/promotions/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Promotion supprimée.");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      notify(data.error ?? "Impossible de supprimer la promotion.", false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark">Promotions</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {rows.length} promotion{rows.length > 1 ? "s" : ""} ·{" "}
            {rows.filter((r) => r.isActive && new Date(r.endDate).getTime() >= now).length} active
            {rows.filter((r) => r.isActive && new Date(r.endDate).getTime() >= now).length > 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={() => setShowCreate((s) => !s)}
          className="inline-flex items-center gap-2 bg-secondary hover:bg-secondary-dark text-white text-sm font-bold px-4 py-2.5 rounded-full transition"
        >
          <i className={`fa-solid ${showCreate ? "fa-xmark" : "fa-plus"}`}></i>
          {showCreate ? "Fermer" : "Nouvelle promotion"}
        </button>
      </div>

      {flash && (
        <div
          className={`border text-sm font-medium rounded-xl px-4 py-3 mb-4 flex items-center gap-2 ${
            flash.ok ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <i className={`fa-solid ${flash.ok ? "fa-check" : "fa-triangle-exclamation"}`}></i>
          {flash.msg}
        </div>
      )}

      {showCreate && <PromoCreateForm categories={categories} products={products} onCancel={() => setShowCreate(false)} onCreate={createPromo} />}

      {/* Search */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-6 shadow-sm">
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher : titre, famille…"
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm transition"
          />
        </div>
      </div>

      {/* List */}
      {shown.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center">
          <i className="fa-solid fa-inbox text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500 font-medium">Aucune promotion ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {shown.map((row) => (
            <PromoCard
              key={row.id}
              row={row}
              categories={categories}
              products={products}
              now={now}
              editing={editing === row.id}
              onEdit={() => setEditing(editing === row.id ? null : row.id)}
              initialForm={formFromRow(row)}
              onUpdate={(form) => updatePromo(row, form)}
              onToggle={() => toggleActive(row)}
              onDelete={() => deletePromo(row)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function statusOf(row: PanelPromoRow, now: number): { label: string; cls: string } {
  const start = new Date(row.startDate).getTime();
  const end = new Date(row.endDate).getTime();
  if (!row.isActive) return { label: "Désactivée", cls: "bg-gray-100 text-gray-500" };
  if (now < start) return { label: "À venir", cls: "bg-blue-100 text-blue-600" };
  if (now > end) return { label: "Expirée", cls: "bg-gray-100 text-gray-500" };
  return { label: "Active", cls: "bg-green-100 text-green-700" };
}

function PromoCard({
  row,
  categories,
  products,
  now,
  editing,
  onEdit,
  initialForm,
  onUpdate,
  onToggle,
  onDelete,
}: {
  row: PanelPromoRow;
  categories: PanelPromoCategory[];
  products: PanelPromoProduct[];
  now: number;
  editing: boolean;
  onEdit: () => void;
  initialForm: PromoForm;
  onUpdate: (form: PromoForm) => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [form, setForm] = useState<PromoForm | null>(null);
  const status = statusOf(row, now);

  function startEdit() {
    setForm(initialForm);
    onEdit();
  }
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    onUpdate(form);
  }

  return (
    <div
      className={`bg-white border rounded-2xl shadow-sm overflow-hidden ${
        row.isActive && now >= new Date(row.startDate).getTime() && now <= new Date(row.endDate).getTime()
          ? "border-secondary/30"
          : "border-gray-100"
      }`}
    >
      <div className="p-5 flex flex-col lg:flex-row lg:items-center gap-4">
        {/* Thumbnail */}
        <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
          {row.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={row.image} alt={row.titleFr} className="w-full h-full object-cover" />
          ) : (
            <i className="fa-solid fa-fire-flame-curved text-2xl text-secondary/40"></i>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-dark">{row.titleFr}</span>
            <span dir="rtl" className="text-sm text-gray-500">{row.titleAr}</span>
            <span className="text-[10px] font-bold text-white bg-secondary rounded-full px-2.5 py-0.5">
              {promoBadge(row)}
            </span>
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${status.cls}`}>
              {status.label}
            </span>
          </div>
          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 flex-wrap">
            <span>
              <i className="fa-regular fa-calendar mr-1"></i>
              {new Date(row.startDate).toLocaleDateString("fr-FR")} → {new Date(row.endDate).toLocaleDateString("fr-FR")}
            </span>
            {row.category ? (
              <span>
                <i className="fa-solid fa-folder mr-1"></i>
                {row.category.nameFr}
              </span>
            ) : (
              <span>
                <i className="fa-solid fa-globe mr-1"></i>
                Toute la boutique
              </span>
            )}
            {row.productCount > 0 && (
              <span>
                <i className="fa-solid fa-tags mr-1"></i>
                {row.productCount} produit{row.productCount > 1 ? "s" : ""} ciblé{row.productCount > 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onToggle}
            className={`text-sm font-bold px-4 py-2.5 rounded-xl transition ${
              row.isActive
                ? "bg-gray-100 text-gray-600 hover:bg-gray-200"
                : "bg-green-100 text-green-700 hover:bg-green-200"
            }`}
          >
            <i className={`fa-solid ${row.isActive ? "fa-pause" : "fa-play"} mr-1.5`}></i>
            {row.isActive ? "Désactiver" : "Activer"}
          </button>
          <button
            onClick={startEdit}
            className="w-10 h-10 rounded-xl bg-gray-100 text-gray-600 hover:bg-primary/10 hover:text-primary transition"
            aria-label="Modifier"
          >
            <i className="fa-solid fa-pen"></i>
          </button>
          <button
            onClick={onDelete}
            className="w-10 h-10 rounded-xl bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-500 transition"
            aria-label="Supprimer"
          >
            <i className="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>

      {/* Inline edit */}
      {editing && form && (
        <form onSubmit={submit} className="border-t border-gray-100 bg-gray-50/60 p-5">
          <PromoFormFields
            form={form}
            setForm={setForm}
            categories={categories}
            products={products}
          />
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
      )}
    </div>
  );
}

/* Shared form body (create + edit) */
function PromoFormFields({
  form,
  setForm,
  categories,
  products,
}: {
  form: PromoForm;
  setForm: (f: PromoForm) => void;
  categories: PanelPromoCategory[];
  products: PanelPromoProduct[];
}) {
  const set = (k: keyof PromoForm, v: unknown) => setForm({ ...form, [k]: v });
  const [prodSearch, setProdSearch] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  const searched = useMemo(() => {
    const q = prodSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.code, p.nameAr, p.nameFr ?? "", p.familyName].join(" ").toLowerCase().includes(q)
    );
  }, [products, prodSearch]);

  function toggleProduct(pid: string) {
    const has = form.productIds.includes(pid);
    set("productIds", has ? form.productIds.filter((x) => x !== pid) : [...form.productIds, pid]);
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <Field label="Titre (français)">
        <input value={form.titleFr} onChange={(e) => set("titleFr", e.target.value)} required className="input-admin" />
      </Field>
      <Field label="Titre (arabe)">
        <input dir="rtl" value={form.titleAr} onChange={(e) => set("titleAr", e.target.value)} required className="input-admin" />
      </Field>
      <Field label="Image (URL)" hint="Optionnel.">
        <input value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="https://…" className="input-admin" />
      </Field>

      <Field label="Remise (%)">
        <input
          type="number"
          min={0}
          max={100}
          step={0.01}
          value={form.discountPct}
          onChange={(e) => set("discountPct", e.target.value)}
          placeholder="ex : 15"
          className="input-admin"
        />
      </Field>
      <Field label="Prix promo TTC" hint="Alternative ou cumul — le prix le plus bas s'applique.">
        <input
          type="number"
          min={0}
          step={0.01}
          value={form.promoPrice}
          onChange={(e) => set("promoPrice", e.target.value)}
          placeholder="ex : 49.90"
          className="input-admin"
        />
      </Field>
      <Field label="Description">
        <input value={form.description} onChange={(e) => set("description", e.target.value)} className="input-admin" />
      </Field>

      <Field label="Début">
        <input type="date" value={form.startDate} onChange={(e) => set("startDate", e.target.value)} required className="input-admin" />
      </Field>
      <Field label="Fin">
        <input type="date" value={form.endDate} onChange={(e) => set("endDate", e.target.value)} required className="input-admin" />
      </Field>
      <div className="flex items-center gap-2 self-end pb-2">
        <label className="flex items-center gap-2 text-sm font-medium text-gray-600 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => set("isActive", e.target.checked)}
            className="w-4 h-4 accent-primary"
          />
          Promotion active
        </label>
      </div>

      {/* Targeting: family + products */}
      <div className="md:col-span-3">
        <span className="text-[11px] font-bold uppercase tracking-wide text-gray-400">Ciblage</span>
        <div className="grid md:grid-cols-2 gap-4 mt-1">
          <Field label="Famille (optionnel)" hint="Laisser vide = toute la boutique.">
            <select
              value={form.categoryId}
              onChange={(e) => set("categoryId", e.target.value)}
              className="input-admin"
            >
              <option value="">Toute la boutique</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nameFr}
                </option>
              ))}
            </select>
          </Field>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wide text-gray-400">
                Produits ciblés ({form.productIds.length})
              </span>
            </div>
            {showPicker && (
              <input
                value={prodSearch}
                onChange={(e) => setProdSearch(e.target.value)}
                placeholder="Filtrer les produits…"
                className="input-admin mb-2"
              />
            )}
            <button
              type="button"
              onClick={() => setShowPicker((s) => !s)}
              className="text-xs font-bold text-primary hover:underline mb-2"
            >
              {showPicker ? "Fermer la liste" : "Cibler des produits spécifiques…"}
            </button>
            {showPicker && (
              <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-xl">
                {searched.slice(0, 100).map((p) => {
                  const checked = form.productIds.includes(p.id);
                  return (
                    <label
                      key={p.id}
                      className="flex items-center gap-2 px-3 py-2 border-b border-gray-50 last:border-0 text-sm cursor-pointer hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleProduct(p.id)}
                        className="accent-primary"
                      />
                      <span className="font-mono text-xs text-gray-400">{p.code}</span>
                      <span className="flex-1 truncate text-dark">{p.nameFr || p.nameAr}</span>
                      <span className="text-[11px] text-gray-400">{p.familyName}</span>
                    </label>
                  );
                })}
                {searched.length === 0 && (
                  <p className="px-3 py-4 text-sm text-gray-400">Aucun produit trouvé.</p>
                )}
              </div>
            )}
          </div>
        </div>
        <p className="text-[11px] text-gray-400 mt-2">
          <i className="fa-solid fa-circle-info mr-1"></i>
          Cible = famille {form.categoryId ? "sélectionnée" : "toutes"} {form.productIds.length > 0 ? `+ ${form.productIds.length} produit(s) précis` : ""} · le produit concerné bénéficie de la meilleure offre (remise ou prix le plus bas).
        </p>
      </div>
    </div>
  );
}

function PromoCreateForm({
  categories,
  products,
  onCancel,
  onCreate,
}: {
  categories: PanelPromoCategory[];
  products: PanelPromoProduct[];
  onCancel: () => void;
  onCreate: (form: PromoForm) => Promise<void>;
}) {
  const [form, setForm] = useState<PromoForm>({
    titleAr: "",
    titleFr: "",
    description: "",
    discountPct: "",
    promoPrice: "",
    startDate: toDateInput(new Date().toISOString()),
    endDate: toDateInput(new Date(Date.now() + 30 * 86400000).toISOString()),
    isActive: true,
    image: "",
    categoryId: "",
    productIds: [],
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
    <form onSubmit={submit} className="bg-white border border-secondary/30 rounded-2xl p-5 mb-6 shadow-sm">
      <h2 className="text-lg font-bold text-dark mb-4">
        <i className="fa-solid fa-fire-flame-curved mr-2 text-secondary"></i>Nouvelle promotion
      </h2>
      <PromoFormFields form={form} setForm={setForm} categories={categories} products={products} />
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
          className="px-4 py-2.5 rounded-xl bg-secondary text-white text-sm font-bold hover:bg-secondary-dark transition disabled:opacity-50"
        >
          <i className="fa-solid fa-plus mr-1.5"></i>{busy ? "Création…" : "Créer la promotion"}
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
