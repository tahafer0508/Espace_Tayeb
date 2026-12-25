import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/services/admin-auth";
import { importProductsExcel } from "@/lib/services/excel.service";
import { importExcelResultSchema } from "@/lib/schemas";

/**
 * GET /api/admin/import-products
 * Returns a ready-to-fill .xlsx template matching the commercial-export
 * columns that importProductsExcel() expects.
 */
export async function GET() {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const headers = [
    "Code article",
    "libelle",
    "Famille",
    "Sous famille",
    "Unité",
    "TVA",
    "Prix de Vente HT",
    "Prix de Vente TTC",
    "Prix minimum HT",
    "Prix minimum TTC",
  ];
  const ws = XLSX.utils.aoa_to_sheet([
    headers,
    ["Ar00001", "Eau de Javel 5L (ex.)", "PRODUITS Nettoyage", "Javel", "Litre", 20, 18, 21.6, 15, 18],
  ]);
  ws["!cols"] = headers.map((h) => ({ wch: Math.max(12, h.length + 2) }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Articles");
  const out = Buffer.from(XLSX.write(wb, { type: "base64", bookType: "xlsx" }), "base64");
  return new NextResponse(out, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="modele_import_Article.xlsx"',
    },
  });
}

/**
 * POST /api/admin/import-products
 * Body: multipart/form-data with a `file` field (.xlsx or .csv — the
 * commercial-management export format, see excel.service.ts).
 *
 * Upserts products by their code (Excel is the source of truth for the
 * commercial file). Families that do not exist yet are auto-created.
 * Returns a per-line report so the UI can show what happened.
 */
export async function POST(req: Request) {
  if (!(await isAdminSession())) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const form = await req.formData().catch(() => null);
  if (!form) {
    return NextResponse.json({ error: "Envoi invalide (multipart attendu)." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Fichier manquant." }, { status: 400 });
  }
  if (file.size > 15 * 1024 * 1024) {
    return NextResponse.json({ error: "Fichier trop volumineux (max 15 Mo)." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  // A non-xlsx file fails XLSX.read or yields an empty sheet; we catch both.
  let result;
  try {
    result = await importProductsExcel(buffer);
  } catch (e) {
    return NextResponse.json(
      { error: `Fichier illisible : ${String((e as Error).message ?? e)}` },
      { status: 400 }
    );
  }

  // Normalize through the shared schema (guards against shape drift).
  const validated = importExcelResultSchema.safeParse({
    inserted: result.inserted,
    updated: result.updated,
    skipped: result.skipped,
  });
  if (!validated.success) {
    return NextResponse.json({ error: "Résultat d'import inattendu." }, { status: 500 });
  }

  const totalProducts = await prisma.product.count();
  return NextResponse.json({ ...validated.data, totalProducts });
}
