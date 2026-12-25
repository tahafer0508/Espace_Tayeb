/* eslint-disable no-console */
import { PrismaClient, Prisma } from "@prisma/client";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const prisma = new PrismaClient();

type SeedProduct = {
  code: string;
  nameAr: string;
  family: string;
  subFamily: string | null;
  unit: string | null;
  tvaRate: number;
  priceHt: number | null;
  priceTtc: number | null;
  minPriceHt: number | null;
  minPriceTtc: number | null;
  image: string | null;
  hasPhoto: boolean;
};

const FAMILIES: Record<string, { ar: string; fr: string; slug: string }> = {
  "PRODUITS Nettoyage": { ar: "منتجات التنظيف", fr: "Produits Nettoyage", slug: "nettoyage" },
  "PRODUITS BEAUTE": { ar: "منتجات التجميل", fr: "Produits Beauté", slug: "beaute" },
  "PRODUITS FARINE": { ar: "منتجات الدقيق", fr: "Produits Farine", slug: "farine" },
  "ALIMENTATION": { ar: "الغذاء", fr: "Alimentation", slug: "alimentation" },
  "LESSIVES": { ar: "منظفات الغسيل", fr: "Lessives", slug: "lessives" },
  "AROMATIQUE": { ar: "عطور ونكهات", fr: "Aromatique", slug: "aromatique" },
  "Acessoires Téléphone": { ar: "إكسسوارات الهاتف", fr: "Accessoires Téléphone", slug: "accessoires-telephone" },
  "PRODUITS POULET": { ar: "منتجات الدواجن", fr: "Produits Poullet", slug: "poulet" },
  "PRDUITS CUISINE": { ar: "معدات المطبخ", fr: "Produits Cuisine", slug: "cuisine" },
  "SERVIETTES": { ar: "مناشف", fr: "Serviettes", slug: "serviettes" },
  "ACESSOIRES CUISINE": { ar: "إكسسوارات المطبخ", fr: "Accessoires Cuisine", slug: "accessoires-cuisine" },
  "Fourniture Burau": { ar: "مستلزمات المكتب", fr: "Fourniture Bureau", slug: "fourniture-bureau" },
  "HUILE DE TABLE": { ar: "زيت المائدة", fr: "Huile de Table", slug: "huile-de-table" },
  "Herborie": { ar: "أعشاب طبيعية", fr: "Herboristerie", slug: "herboristerie" },
  "BISCUITERIE": { ar: "البسكويت والحلويات", fr: "Biscuiterie", slug: "biscuiterie" },
};

const DECIMAL = (v: number | null | undefined, d = 2): Prisma.Decimal | undefined =>
  v == null ? undefined : new Prisma.Decimal(v);

function daysFromNow(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

function daysAgo(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

async function main() {
  const dir = join(__dirname, "seed-data");
  const products = JSON.parse(readFileSync(join(dir, "products.json"), "utf-8")) as SeedProduct[];

  console.log(`[seed] ${products.length} produits à importer…`);

  // ---- Categories -------------------------------------------------
  const families = [...new Set(products.map((p) => p.family).filter(Boolean))] as string[];
  for (let i = 0; i < families.length; i++) {
    const code = families[i];
    const meta = FAMILIES[code] ?? {
      ar: code,
      fr: code,
      slug: code.toLowerCase().replace(/\s+/g, "-"),
    };
    await prisma.category.upsert({
      where: { code },
      update: { nameAr: meta.ar, nameFr: meta.fr, slug: meta.slug, order: i },
      create: {
        code,
        nameAr: meta.ar,
        nameFr: meta.fr,
        slug: meta.slug,
        order: i,
      },
    });
  }
  console.log(`[seed] ${families.length} familles créées`);

  const catByCode = new Map(
    (await prisma.category.findMany({ select: { code: true, id: true } })).map(
      (c) => [c.code, c.id]
    )
  );

  // ---- Products ---------------------------------------------------
  let ok = 0;
  let failed = 0;
  for (const p of products) {
    const categoryId = catByCode.get(p.family);
    if (!categoryId) {
      failed++;
      console.warn(`[seed] famille inconnue: ${p.family} (${p.code})`);
      continue;
    }
    try {
      await prisma.product.upsert({
        where: { code: p.code },
        update: {
          nameAr: p.nameAr,
          categoryId,
          subFamily: p.subFamily,
          unit: p.unit,
          tvaRate: DECIMAL(p.tvaRate, 2)!,
          priceHt: DECIMAL(p.priceHt),
          priceTtc: DECIMAL(p.priceTtc),
          minPriceHt: DECIMAL(p.minPriceHt),
          minPriceTtc: DECIMAL(p.minPriceTtc),
          image: p.image,
        },
        create: {
          code: p.code,
          nameAr: p.nameAr,
          categoryId,
          subFamily: p.subFamily,
          unit: p.unit,
          tvaRate: DECIMAL(p.tvaRate, 2)!,
          priceHt: DECIMAL(p.priceHt),
          priceTtc: DECIMAL(p.priceTtc),
          minPriceHt: DECIMAL(p.minPriceHt),
          minPriceTtc: DECIMAL(p.minPriceTtc),
          image: p.image,
          stockStatus: p.priceTtc == null ? "ON_REQUEST" : "IN_STOCK",
        },
      });
      ok++;
    } catch (e) {
      failed++;
      console.error(`[seed] erreur produit ${p.code}:`, e);
    }
  }
  console.log(`[seed] produits: ${ok} OK, ${failed} échecs`);

  // ---- Featured products (best sellers on home page) --------------
  const priced = products.filter((p) => p.priceTtc != null);
  const featured = priced.slice(0, 8).map((p) => p.code);
  await prisma.product.updateMany({
    where: { code: { in: featured } },
    data: { isFeatured: true },
  });
  await prisma.product.updateMany({
    where: { code: { notIn: featured } },
    data: { isFeatured: false },
  });

  // ---- Sample promotions (admin-manageable demo data) ------------
  const byCode = new Map(products.map((p) => [p.code, p]));
  const promoSamples: Array<{
    code: string;
    titleAr: string;
    titleFr: string;
    discountPct?: number;
    promoPrice?: number;
    start: Date;
    end: Date;
    descriptionAr?: string;
    descriptionFr?: string;
  }> = [
    {
      code: "Ar00254", // ABC floor cleaner 4L
      titleAr: "تنظيف الأرضيات ABC 4 لتر — عرض خاص",
      titleFr: "Nettoyant sol ABC 4L – Offre spéciale",
      discountPct: 20,
      start: daysAgo(5),
      end: daysFromNow(20),
      descriptionAr: "خصم 20٪ على منظف الأرضيات ABC 4 لتر لفترة محدودة.",
      descriptionFr: "20% de remise sur le nettoyant sol ABC 4L pour une durée limitée.",
    },
    {
      code: "Ar00262", // Couscous Kenz 1kg
      titleAr: "كسكس كنز 1كغ — سعر ترويجي",
      titleFr: "Couscous Kenz 1 kg – Prix promo",
      promoPrice: 10,
      start: daysAgo(2),
      end: daysFromNow(15),
      descriptionFr: "Prix promotionnel exceptionnel pendant les fêtes.",
      descriptionAr: "سعر ترويجي استثنائي في هذه الفترة.",
    },
    {
      code: "Ar00260", // Cooking oil
      titleAr: "زيت الطبخ — عرض الأسبوع",
      titleFr: "Huile de cuisson – Offre de la semaine",
      discountPct: 10,
      start: daysFromNow(-7),
      end: daysFromNow(7),
    },
  ];

  for (const s of promoSamples) {
    const prod = byCode.get(s.code);
    const productId = (
      await prisma.product.findFirst({ where: { code: s.code }, select: { id: true } })
    )?.id;
    if (!productId) continue;
    const basePrice = prod?.priceTtc;
    await prisma.promotion.upsert({
      where: { id: `promo-${s.code}` },
      update: {},
      create: {
        id: `promo-${s.code}`,
        titleAr: s.titleAr,
        titleFr: s.titleFr,
        description: s.descriptionFr ?? s.descriptionAr,
        discountPct: s.discountPct ? DECIMAL(s.discountPct, 2) : undefined,
        promoPrice: s.promoPrice ? DECIMAL(s.promoPrice) : undefined,
        startDate: s.start,
        endDate: s.end,
        isActive: true,
        products: { connect: { id: productId } },
      },
    });
    void basePrice;
  }
  console.log(`[seed] ${promoSamples.length} promotions d'exemple`);

  const total = await prisma.product.count();
  const catCount = await prisma.category.count();
  const promoCount = await prisma.promotion.count();
  console.log(`[seed] terminé — produits: ${total}, familles: ${catCount}, promos: ${promoCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
