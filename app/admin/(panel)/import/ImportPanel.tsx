"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type SkippedRow = { row: number; reason: string };

type ImportResult = {
  inserted: number;
  updated: number;
  skipped: SkippedRow[];
  totalProducts?: number;
};

export function ImportPanel() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [dragOver, setDragOver] = useState(false);

  function acceptFile(f: File | undefined | null) {
    if (!f) return;
    const okExt = /\.(xlsx|csv|xls)$/i.test(f.name);
    if (!okExt) {
      setError("Format non pris en charge — joignez un fichier .xlsx, .xls ou .csv.");
      return;
    }
    setError(null);
    setResult(null);
    setFile(f);
  }

  async function upload() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/admin/import-products", { method: "POST", body: form });
    setBusy(false);
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setResult(data as ImportResult);
      router.refresh();
    } else {
      setError(data.error ?? "L'import a échoué.");
    }
  }

  const totalSkipped = result?.skipped.length ?? 0;

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark">Import Excel</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Chargez le fichier de gestion commerciale — les articles sont créés ou mis à jour par code.
          </p>
        </div>
        {/* API route that returns a file download (Content-Disposition: attachment) —
            a plain <a> is correct here. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/api/admin/import-products"
          className="inline-flex items-center gap-2 bg-dark hover:opacity-90 text-white text-sm font-bold px-4 py-2.5 rounded-full transition"
        >
          <i className="fa-solid fa-download"></i> Télécharger le modèle
        </a>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          acceptFile(e.dataTransfer.files?.[0]);
        }}
        className={`border-2 border-dashed rounded-3xl p-10 text-center transition ${
          dragOver ? "border-primary bg-primary/5" : "border-gray-200 bg-white"
        }`}
      >
        <i className="fa-solid fa-file-excel text-4xl text-primary/40 mb-4"></i>
        <p className="text-gray-600 font-medium">
          Glissez votre fichier ici, ou
        </p>
        <div className="mt-4 flex items-center justify-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-bold px-4 py-2.5 rounded-full transition"
          >
            <i className="fa-solid fa-upload"></i> Choisir un fichier
          </button>
          {file && (
            <span className="inline-flex items-center gap-2 text-sm font-medium text-dark bg-gray-100 rounded-full px-4 py-2">
              <i className="fa-solid fa-file-excel text-primary"></i>
              {file.name}
              <button
                type="button"
                onClick={() => {
                  setFile(null);
                  if (inputRef.current) inputRef.current.value = "";
                }}
                className="text-gray-400 hover:text-red-500"
                aria-label="Retirer le fichier"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </span>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="hidden"
          onChange={(e) => acceptFile(e.target.files?.[0])}
        />
        <p className="text-xs text-gray-400 mt-5">
          Colonnes attendues : Code article · libellé · Famille · Sous famille · Unité · TVA · Prix HT ·
          Prix TTC · Prix min. HT · Prix min. TTC — les familles manquantes sont créées automatiquement.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-medium rounded-xl px-4 py-3 mt-4 flex items-center gap-2">
          <i className="fa-solid fa-triangle-exclamation"></i> {error}
        </div>
      )}

      <div className="mt-5">
        <button
          onClick={upload}
          disabled={!file || busy}
          className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white text-sm font-bold px-5 py-3 rounded-full transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <i className={`fa-solid ${busy ? "fa-spinner fa-spin" : "fa-rotate"}`}></i>
          {busy ? "Import en cours…" : "Lancer l'import"}
        </button>
      </div>

      {/* Result report */}
      {result && (
        <div className="mt-8 bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100">
            <h2 className="text-lg font-bold text-dark">
              <i className="fa-solid fa-clipboard-check mr-2 text-primary"></i>Rapport de l&apos;import
            </h2>
            {typeof result.totalProducts === "number" && (
              <p className="text-xs text-gray-400 mt-0.5">
                Catalogue : {result.totalProducts} produit{result.totalProducts > 1 ? "s" : ""} au total
                après l&apos;import.
              </p>
            )}
          </div>
          <div className="grid grid-cols-3 divide-x divide-gray-100">
            <Stat label="Créés" value={result.inserted} icon="fa-circle-plus" cls="text-green-600 bg-green-50" />
            <Stat label="Mis à jour" value={result.updated} icon="fa-rotate" cls="text-blue-600 bg-blue-50" />
            <Stat label="Ignorés" value={totalSkipped} icon="fa-ban" cls={totalSkipped > 0 ? "text-red-600 bg-red-50" : "text-gray-400 bg-gray-50"} />
          </div>

          {totalSkipped > 0 && (
            <div className="p-5 border-t border-gray-100">
              <h3 className="text-sm font-bold text-dark mb-3">
                Lignes ignorées ({totalSkipped})
              </h3>
              <div className="max-h-72 overflow-y-auto border border-gray-100 rounded-xl">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-gray-50">
                    <tr className="text-left text-[11px] uppercase tracking-wide text-gray-400">
                      <th className="py-2 px-4 w-24">Ligne</th>
                      <th className="py-2 px-4">Raison</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.skipped.map((s, i) => (
                      <tr key={i} className="border-t border-gray-50">
                        <td className="py-2 px-4 font-mono text-xs text-gray-500">#{s.row}</td>
                        <td className="py-2 px-4 text-gray-600">{s.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  icon,
  cls,
}: {
  label: string;
  value: number;
  icon: string;
  cls: string;
}) {
  return (
    <div className="p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${cls}`}>
        <i className={`fa-solid ${icon}`}></i>
      </div>
      <p className="text-2xl font-bold text-dark">{value}</p>
      <p className="text-xs text-gray-400 font-medium">{label}</p>
    </div>
  );
}
