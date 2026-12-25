"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Field } from "../AdminForm";

export type PanelFamilyRow = {
  id: string;
  code: string;
  nameAr: string;
  nameFr: string;
  slug: string;
  image: string | null;
  order: number;
  productCount: number;
};

type Props = { rows: PanelFamilyRow[] };

type FamilyForm = {
  code: string;
  nameAr: string;
  nameFr: string;
  slug: string;
  order: number;
  image: string;
};

/** Payload sent to PATCH /api/admin/categories/[id]. `image` may be null (remove). */
type FamilyPatch = {
  nameAr?: string;
  nameFr?: string;
  slug?: string;
  order?: number;
  image?: string | null;
};

const EMPTY_FORM: FamilyForm = { code: "", nameAr: "", nameFr: "", slug: "", order: 0, image: "" };

export function FamiliesPanel({ rows }: Props) {
  const router = useRouter();
  const [flash, setFlash] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<PanelFamilyRow | null>(null);
  const [query, setQuery] = useState("");

  const shown = rows.filter((r) =>
    [r.code, r.nameAr, r.nameFr, r.slug]
      .join(" ")
      .toLowerCase()
      .includes(query.trim().toLowerCase())
  );

  function notify(message: string, ok = true) {
    setFlash(`${ok ? "ok" : "err"}:${message}`);
    setTimeout(() => setFlash(null), 4000);
  }

  async function createFamily(form: FamilyForm) {
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setShowCreate(false);
      notify("Famille créée.");
      router.refresh();
    } else {
      // The error is shown inline in the form (see FamilyCreateForm).
      throw new Error(data.error ?? "Impossible de créer la famille.");
    }
  }

  async function updateFamily(id: string, data: FamilyPatch) {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      setEditing(null);
      notify("Famille mise à jour.");
      router.refresh();
    } else {
      const body = await res.json().catch(() => ({}));
      notify(body.error ?? "Impossible de mettre à jour la famille.", false);
    }
  }

  async function deleteFamily(row: PanelFamilyRow) {
    if (
      !confirm(
        `Supprimer la famille « ${row.nameFr} » ?` +
          (row.productCount > 0
            ? ` Elle contient ${row.productCount} produit(s) : la suppression sera refusée.`
            : "")
      )
    )
      return;
    const res = await fetch(`/api/admin/categories/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Famille supprimée.");
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      notify(data.error ?? "Impossible de supprimer la famille.", false);
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark">Familles</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {rows.length} famille{rows.length > 1 ? "s" : ""} de produits
          </p>
        </div>
        <button
          onClick={() => setShowCreate((s) => !s)}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-bold px-4 py-2.5 rounded-full transition"
        >
          <i className={`fa-solid ${showCreate ? "fa-xmark" : "fa-plus"}`}></i>
          {showCreate ? "Fermer" : "Nouvelle famille"}
        </button>
      </div>

      {flash && (
        <div
          className={`border text-sm font-medium rounded-xl px-4 py-3 mb-4 flex items-center gap-2 ${
            flash.startsWith("ok")
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <i className={`fa-solid ${flash.startsWith("ok") ? "fa-check" : "fa-triangle-exclamation"}`}></i>
          {flash.slice(flash.indexOf(":") + 1)}
        </div>
      )}

      {/* Create form */}
      {showCreate && (
        <FamilyCreateForm onCancel={() => setShowCreate(false)} onCreate={createFamily} />
      )}

      {/* Search */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 mb-6 shadow-sm">
        <div className="relative">
          <i className="fa-solid fa-magnifying-glass absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher : code, nom arabe, nom français, slug…"
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-sm transition"
          />
        </div>
      </div>

      {/* Families list */}
      {shown.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center">
          <i className="fa-solid fa-inbox text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500 font-medium">Aucune famille ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {shown.map((row) => (
            <FamilyCard
              key={row.id}
              row={row}
              editing={editing?.id === row.id}
              onEdit={() => setEditing(row)}
              onUpdate={(data) => updateFamily(row.id, data)}
              onDelete={() => deleteFamily(row)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function FamilyCard({
  row,
  editing,
  onEdit,
  onUpdate,
  onDelete,
}: {
  row: PanelFamilyRow;
  editing: boolean;
  onEdit: () => void;
  onUpdate: (data: FamilyPatch) => void;
  onDelete: () => void;
}) {
  const [form, setForm] = useState<FamilyForm | null>(null);

  function startEdit() {
    setForm({
      code: row.code,
      nameAr: row.nameAr,
      nameFr: row.nameFr,
      slug: row.slug,
      order: row.order,
      image: row.image ?? "",
    });
    onEdit();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    await onUpdate({
      nameAr: form.nameAr,
      nameFr: form.nameFr,
      slug: form.slug,
      order: Number(form.order),
      image: form.image.trim() || null,
    });
  }

  return (
    <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-5 flex flex-col md:flex-row md:items-center gap-4">
        <div className="w-14 h-14 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
          {row.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={row.image} alt={row.nameFr} className="w-full h-full object-cover" />
          ) : (
            <i className="fa-solid fa-folder-open text-2xl text-gray-300"></i>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold text-dark text-sm">{row.code}</span>
            <span className="text-xs font-bold text-primary bg-primary/10 rounded-full px-2.5 py-0.5">
              {row.productCount} produit{row.productCount > 1 ? "s" : ""}
            </span>
            {row.order > 0 && (
              <span className="text-[11px] text-gray-400 font-medium">ordre : {row.order}</span>
            )}
          </div>
          <p className="text-sm font-medium text-dark mt-1">
            <span dir="rtl">{row.nameAr}</span>
            <span className="text-gray-400 font-normal"> · {row.nameFr}</span>
            <span className="text-gray-400 font-normal"> · /{row.slug}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={startEdit}
            className="inline-flex items-center gap-2 text-sm font-bold px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 hover:bg-primary/10 hover:text-primary transition"
          >
            <i className="fa-solid fa-pen"></i> Modifier
          </button>
          <button
            onClick={onDelete}
            className="w-10 h-10 rounded-xl bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500 transition"
            aria-label="Supprimer"
          >
            <i className="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>

      {/* Inline edit form */}
      {editing && form && (
        <form onSubmit={save} className="border-t border-gray-100 bg-gray-50/60 p-5">
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Code (immuable)">
              <input
                value={form.code}
                disabled
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 bg-gray-100 text-gray-500 text-sm outline-none cursor-not-allowed"
              />
            </Field>
            <Field label="Slug">
              <input
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="nettoyage-menage"
                pattern="[a-z0-9-]+"
                title="minuscules, chiffres et tirets uniquement"
                required
                className="input-admin"
              />
            </Field>
            <Field label="Nom (arabe)">
              <input
                dir="rtl"
                value={form.nameAr}
                onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
                required
                className="input-admin"
              />
            </Field>
            <Field label="Nom (français)">
              <input
                value={form.nameFr}
                onChange={(e) => setForm({ ...form, nameFr: e.target.value })}
                required
                className="input-admin"
              />
            </Field>
            <Field label="Ordre d'affichage">
              <input
                type="number"
                min={0}
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="input-admin"
              />
            </Field>
            <Field label="Image (URL)">
              <input
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                placeholder="https://… (laisser vide pour retirer)"
                className="input-admin"
              />
            </Field>
          </div>
          <div className="flex items-center gap-2 mt-5">
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:bg-primary-dark transition"
            >
              <i className="fa-solid fa-check mr-1.5"></i>Enregistrer
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function FamilyCreateForm({
  onCancel,
  onCreate,
}: {
  onCancel: () => void;
  onCreate: (form: FamilyForm) => Promise<void>;
}) {
  const [form, setForm] = useState<FamilyForm>(EMPTY_FORM);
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
    <form
      onSubmit={submit}
      className="bg-white border border-primary/20 rounded-2xl p-5 mb-6 shadow-sm"
    >
      <h2 className="text-lg font-bold text-dark mb-4">
        <i className="fa-solid fa-folder-plus mr-2 text-primary"></i>Nouvelle famille
      </h2>
      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Code (unique)">
          <input
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            placeholder="PRODUITS Nettoyage"
            required
            className="input-admin"
          />
        </Field>
        <Field label="Slug (URL)">
          <input
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="nettoyage-menage"
            pattern="[a-z0-9-]+"
            title="minuscules, chiffres et tirets uniquement"
            required
            className="input-admin"
          />
        </Field>
        <Field label="Nom (arabe)">
          <input
            dir="rtl"
            value={form.nameAr}
            onChange={(e) => setForm({ ...form, nameAr: e.target.value })}
            required
            className="input-admin"
          />
        </Field>
        <Field label="Nom (français)">
          <input
            value={form.nameFr}
            onChange={(e) => setForm({ ...form, nameFr: e.target.value })}
            required
            className="input-admin"
          />
        </Field>
        <Field label="Ordre d'affichage">
          <input
            type="number"
            min={0}
            value={form.order}
            onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
            className="input-admin"
          />
        </Field>
        <Field label="Image (URL)">
          <input
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            placeholder="https://… (optionnel)"
            className="input-admin"
          />
        </Field>
      </div>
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
          <i className="fa-solid fa-plus mr-1.5"></i>{busy ? "Création…" : "Créer la famille"}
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
