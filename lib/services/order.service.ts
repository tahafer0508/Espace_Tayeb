import { prisma } from "@/lib/prisma";
import { effectivePrice } from "@/lib/domain/pricing";
import type { CheckoutInput } from "@/lib/schemas";

export type OrderResult = {
  orderNumber: string;
  totalTtc: number;
  lines: Array<{
    code: string;
    name: string;
    quantity: number;
    priceUnit: number;
    promoApplied: boolean;
  }>;
};

/**
 * Validate + persist a customer order.
 * Prices are ALWAYS recomputed server-side from the database (source of truth)
 * so the client cannot tamper with totals.
 */
export async function placeOrder(input: CheckoutInput): Promise<OrderResult> {
  const items = input.items;

  // Load products (with their active promos, INCLUDING their explicit product
  // list so family/product/global targeting can be resolved).
  const products = await prisma.product.findMany({
    where: { id: { in: items.map((i) => i.productId) } },
    include: {
      promotions: {
        where: { isActive: true, endDate: { gte: new Date() }, startDate: { lte: new Date() } },
        include: { products: { select: { id: true } } },
      },
    },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  let total = 0;
  const lines: OrderResult["lines"] = [];

  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) {
      throw new Error(`Produit inconnu (${item.productId})`);
    }
    const priced = effectivePrice(product, product.promotions, new Date());
    const priceUnit = priced.effectiveTtc;
    if (priceUnit == null) {
      // On-request price: cannot compute total server-side.
      throw new Error(`Le produit ${product.code} a un prix sur demande; contactez-nous par WhatsApp.`);
    }
    const lineTotal = Math.round(priceUnit * item.quantity * 100) / 100;
    total += lineTotal;
    lines.push({
      code: product.code,
      name: product.nameAr,
      quantity: item.quantity,
      priceUnit,
      promoApplied: Boolean(priced.promo),
    });
  }
  total = Math.round(total * 100) / 100;

  // Upsert customer by phone (light account, no email needed).
  const customer = await prisma.customer.upsert({
    where: { phone: input.phone },
    update: {
      name: input.name,
      ...(input.address ? { address: input.address } : {}),
      ...(input.city ? { city: input.city } : {}),
    },
    create: {
      name: input.name,
      phone: input.phone,
      address: input.address || undefined,
      city: input.city || undefined,
    },
  });

  // Generate a per-year sequential order number: CMD-YYYY-0001
  const year = new Date().getFullYear();
  const prefix = `CMD-${year}-`;
  const last = await prisma.order.findFirst({
    where: { orderNumber: { startsWith: prefix } },
    orderBy: { orderNumber: "desc" },
  });
  const seq = (last ? parseInt(last.orderNumber.replace(prefix, ""), 10) : 0) + 1;
  const orderNumber = `${prefix}${String(seq).padStart(4, "0")}`;

  const order = await prisma.order.create({
    data: {
      orderNumber,
      status: "PENDING",
      paymentMethod: "COD",
      totalTtc: total,
      customerId: customer.id,
      items: {
        create: items.map((i) => {
          const line = lines.find((l) => l.code === byId.get(i.productId)?.code);
          return {
            quantity: i.quantity,
            priceUnit: line?.priceUnit ?? 0,
            totalLine: line ? Math.round(line.priceUnit * i.quantity * 100) / 100 : 0,
            productId: i.productId,
          };
        }),
      },
    },
  });

  // Best-effort admin notification email (feature-flagged). Failure must NOT lose the order.
  try {
    const { sendAdminOrderEmail } = await import("@/lib/services/email.service");
    await sendAdminOrderEmail(order, customer, lines, total);
  } catch {
    // notificationSent stays false; admin can see pending emails in /admin.
  }

  return { orderNumber, totalTtc: total, lines };
}

export async function submitRating(
  orderId: string,
  rating: number,
  comment?: string
) {
  return prisma.order.update({
    where: { id: orderId },
    data: { rating, comment },
  });
}

export async function getReviews(limit = 10) {
  // Prioritize 4-5 star reviews (customer proof band on home page)
  const recent = await prisma.order.findMany({
    where: { rating: { gte: 4 } },
    orderBy: { createdAt: "desc" },
    include: { customer: true },
    take: limit,
  });
  const withComments = recent.filter((o) => o.rating != null).slice(0, limit);
  return withComments;
}

export async function adminOrders(filters: { status?: string; limit?: number }) {
  return prisma.order.findMany({
    where: { ...(filters.status ? { status: filters.status } : {}) },
    include: { customer: true, items: { include: { product: true } } },
    orderBy: { createdAt: "desc" },
    take: filters.limit,
  });
}
