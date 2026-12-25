import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";

/**
 * Import products from the commercial-management export format
 * (modele_import_Article.xlsx / .csv).
 *
 * Recognized columns (flexible: accents & spacing tolerant, French headers):
 *   Code article | libelle | Famille | Sous famille | Unité | TVA
 *   Prix de Vente HT | Prix de Vente TTC | Prix minimum HT | Prix minimum TTC
 *
 * Returns a per-line report so the admin UI can show validation errors.
 */

type ParsedRow = {
  row: number; // 1-based spreadsheet row
  code: string;
  nameAr: string;
  family: string;
  subFamily: string;
  unit: string;
  tvaRate: number | null;
  priceHt: number | null;
  priceTtc: number | null;
  minPriceHt: number | null;
  minPriceTtc: number | null;
};

type ImportResult = {
  inserted: number;
  updated: number;
  skipped: Array<{ row: number; reason: string }>;
  total: number;
};

// Tolerant header matcher
function normHeader(h: string): string {
  return h
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

const HEADER_MAP: Record<string, string> = {
  "code article": "code",
  "libelle": "nameAr",
  "famille": "family",
  "sous famille": "subFamily",
  "unite": "unit",
  "tva": "tvaRate",
  "prix de vente ht": "priceHt",
  "prix de vente ttc": "priceTtc",
  "prix minimum ht": "minPriceHt",
  "prix minimum ttc": "minPriceTtc",
};

export async function importProductsExcel(file: Buffer): Promise<ImportResult> {
  const wb = XLSX.read(file, { type: "buffer" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows: Array<Record<string, unknown>> = XLSX.utils.sheet_to_json(sheet, { defval: "" });

  if (rows.length === 0) {
    return { inserted: 0, updated: 0, skipped: [], total: 0 };
  }

  // Build header map from the first row
  const headerRow = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" })[0] as string[];
  // Parse ALL data rows once (re-parsing per row inside the loop was O(n²)).
  const dataRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" }).slice(1) as unknown[][];
  const colMap = new Map<number, string>();
  headerRow.forEach((h, idx) => {
    const mapped = HEADER_MAP[normHeader(String(h))];
    if (mapped) colMap.set(idx, mapped);
  });

  const skipped: ImportResult["skipped"] = [];
  let inserted = 0;
  let updated = 0;
  let dataRow = 0;

  // Validate headers
  if (!colMap.has(0) || !Array.from(colMap.values()).includes("code")) {
    return {
      inserted: 0,
      updated: 0,
      total: rows.length,
      skipped: [{ row: 1, reason: "Colonnes requises manquantes (Code article obligatoire)." }],
    };
  }

  for (let i = 0; i < dataRows.length; i++) {
    dataRow++;
    const raw = dataRows[i];
    const rec: ParsedRow = {
      row: i + 2,
      code: String(raw[0] ?? "").trim(),
      nameAr: String(raw[1] ?? "").trim(),
      family: String(raw[2] ?? "").trim(),
      subFamily: String(raw[3] ?? "").trim(),
      unit: String(raw[4] ?? "").trim(),
      tvaRate: raw[5] === "" ? null : Number(raw[5]),
      priceHt: raw[6] === "" ? null : Number(raw[6]),
      priceTtc: raw[7] === "" ? null : Number(raw[7]),
      minPriceHt: raw[8] === "" ? null : Number(raw[8]),
      minPriceTtc: raw[9] === "" ? null : Number(raw[9]),
    };

    // Per-line validation
    if (!rec.code) {
      skipped.push({ row: rec.row, reason: "Code article manquant" });
      continue;
    }
    if (!rec.family) {
      skipped.push({ row: rec.row, reason: "Famille manquante" });
      continue;
    }
    if (rec.priceTtc != null && isNaN(rec.priceTtc)) {
      skipped.push({ row: rec.row, reason: "Prix TTC invalide" });
      continue;
    }

    // Ensure category exists
    let cat = await prisma.category.findUnique({ where: { code: rec.family } });
    if (!cat) {
      cat = await prisma.category.create({
        data: {
          code: rec.family,
          nameAr: rec.family,
          nameFr: rec.family,
          slug: `import-${Date.now()}-${rec.code}`,
        },
      });
    }

    const existing = await prisma.product.findUnique({ where: { code: rec.code } });

    const data = {
      nameAr: rec.nameAr || rec.code,
      categoryId: cat.id,
      subFamily: rec.subFamily || null,
      unit: rec.unit || null,
      tvaRate: rec.tvaRate != null && !isNaN(rec.tvaRate) ? rec.tvaRate : 20,
      priceHt: rec.priceHt,
      priceTtc: rec.priceTtc,
      minPriceHt: rec.minPriceHt,
      minPriceTtc: rec.minPriceTtc,
      stockStatus: rec.priceTtc == null ? "ON_REQUEST" : "IN_STOCK",
    };

    if (existing) {
      await prisma.product.update({ where: { code: rec.code }, data });
      updated++;
    } else {
      await prisma.product.create({ data: { code: rec.code, ...data } });
      inserted++;
    }
  }

  return { inserted, updated, skipped, total: dataRow };
}

/**
 * Export orders to Excel (.xlsx) — flat, one line per ordered article,
 * ready to import into the commercial-management app.
 * UTF-8 (xlsx handles Unicode natively) to support Arabic + French.
 */
export async function exportOrdersExcel(filters: {
  from?: Date;
  to?: Date;
  status?: string;
  onlyUnexported?: boolean;
}): Promise<Buffer> {
  const where = {
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.from || filters.to
      ? { createdAt: { ...(filters.from ? { gte: filters.from } : {}), ...(filters.to ? { lte: filters.to } : {}) } }
      : {}),
    ...(filters.onlyUnexported ? { exportedAt: null } : {}),
  };

  const orders = await prisma.order.findMany({
    where,
    include: { customer: true, items: { include: { product: { include: { category: true } } } } },
    orderBy: { createdAt: "desc" },
  });

  const rows: Array<Record<string, string | number>> = [];
  for (const order of orders) {
    for (const item of order.items) {
      const promoApplied = item.promotionId ? "Oui" : "Non";
      rows.push({
        "N° Commande": order.orderNumber,
        Date: order.createdAt.toLocaleString("fr-FR"),
        "Nom Client": order.customer.name,
        "Téléphone": order.customer.phone,
        "Adresse": `${order.customer.address ?? ""} ${order.customer.city ? ", " + order.customer.city : ""}`.trim(),
        "Code Article / SKU": item.product.code,
        "Désignation": item.product.nameAr,
        "Famille": item.product.category.code,
        "Quantité": item.quantity,
        "Prix Unitaire TTC": item.priceUnit.toNumber(),
        "Remise / Promo": promoApplied,
        "Total Ligne TTC": item.totalLine.toNumber(),
        "Mode Paiement": order.paymentMethod,
        "Statut": order.status,
      });
    }
  }

  const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{ "N° Commande": "Aucune commande" }]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Commandes");
  return XLSX.write(wb, { type: "buffer", bookType: "xlsx" });
}

export async function markExported(orderIds: string[]) {
  await prisma.order.updateMany({
    where: { id: { in: orderIds } },
    data: { exportedAt: new Date() },
  });
}
