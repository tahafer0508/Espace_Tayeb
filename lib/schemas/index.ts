import { z } from "zod";

// ---------------------------------------------------------------------------
// Shared input schemas (used client-side AND re-applied on the server)
// ---------------------------------------------------------------------------

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^(?:\+212|00212|0)\d{8,10}$/, "Numéro de téléphone invalide (format marocain).");

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(9999),
  // The client may send the price it displayed, but the server RECOMPUTES it
  // from the database (source of truth). It is NOT trusted.
  priceUnit: z.number().nonnegative().optional(),
});

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Le nom complet est requis.").max(120),
  phone: phoneSchema,
  city: z.string().trim().max(80).optional().or(z.literal("")),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  items: z.array(cartItemSchema).min(1, "Le panier est vide."),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email("Email invalide.").max(200),
  phone: phoneSchema.optional().or(z.literal("")),
  subject: z.string().trim().max(200).optional().or(z.literal("")),
  message: z.string().trim().min(5, "Le message est trop court.").max(4000),
  // honeypot field: must stay empty for a real human
  website: z.literal("").optional(),
});

export const ratingSchema = z.object({
  orderId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().or(z.literal("")),
});

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export const adminLoginSchema = z.object({
  password: z.string().min(8),
});

export const importExcelResultSchema = z.object({
  inserted: z.number(),
  updated: z.number(),
  skipped: z.array(z.object({ row: z.number(), reason: z.string() })),
});

export const familyCreateSchema = z.object({
  code: z.string().trim().min(1).max(80),
  nameAr: z.string().trim().min(1),
  nameFr: z.string().trim().min(1),
  slug: z.string().trim().min(1).max(100).regex(/^[a-z0-9-]+$/),
  order: z.number().int().min(0).max(9999).optional(),
  image: z.string().max(500).optional().or(z.literal("")),
});

// ---------------------------------------------------------------------------
// Admin – catalog / promotions
// ---------------------------------------------------------------------------

export const stockStatusSchema = z.enum(["IN_STOCK", "OUT_OF_STOCK", "ON_REQUEST"]);

export const productCreateSchema = z.object({
  code: z.string().trim().min(1).max(80),
  nameAr: z.string().trim().min(1),
  nameFr: z.string().trim().min(1).optional().or(z.literal("")),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  subFamily: z.string().trim().max(120).optional().or(z.literal("")),
  unit: z.string().trim().max(40).optional().or(z.literal("")),
  tvaRate: z.number().min(0).max(100).default(20),
  priceHt: z.number().nonnegative().optional().nullable(),
  priceTtc: z.number().nonnegative().optional().nullable(),
  minPriceHt: z.number().nonnegative().optional().nullable(),
  minPriceTtc: z.number().nonnegative().optional().nullable(),
  image: z.string().max(500).optional().or(z.literal("")),
  isFeatured: z.boolean().default(false),
  stockStatus: stockStatusSchema.default("IN_STOCK"),
  categoryId: z.string().min(1),
});

export const productUpdateSchema = productCreateSchema.partial();

export const promoCreateSchema = z.object({
  titleAr: z.string().trim().min(1),
  titleFr: z.string().trim().min(1),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  // Exactly one of discountPct / promoPrice should drive the price, but the
  // schema allows both; pricing picks the cheapest final price.
  discountPct: z.number().min(0).max(100).optional().nullable(),
  promoPrice: z.number().nonnegative().optional().nullable(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
  isActive: z.boolean().default(true),
  image: z.string().max(500).optional().or(z.literal("")),
  // Targeting: a family, specific products, or both.
  categoryId: z.string().min(1).optional().nullable(),
  productIds: z.array(z.string().min(1)).optional(),
});

export const promoUpdateSchema = promoCreateSchema.partial();
