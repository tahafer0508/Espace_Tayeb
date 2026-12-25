import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAccount } from "@/lib/services/account.server";

/**
 * GET /api/account/orders — order history + status tracking for the
 * current customer. Newest first.
 */
export async function GET() {
  const account = await getAccount();
  if (!account) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { customerId: account.customer.id },
    include: {
      items: {
        include: {
          product: {
            select: { code: true, nameAr: true, nameFr: true, image: true, unit: true, category: { select: { code: true } } },
          },
          promotion: { select: { titleFr: true, titleAr: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const rows = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    totalTtc: Number(o.totalTtc),
    paymentMethod: o.paymentMethod,
    createdAt: o.createdAt.toISOString(),
    rating: o.rating,
    items: o.items.map((it) => ({
      code: it.product.code,
      name: it.product.nameAr,
      image: it.product.image,
      quantity: it.quantity,
      priceUnit: Number(it.priceUnit),
      totalLine: Number(it.totalLine),
      promoApplied: Boolean(it.promotionId),
    })),
  }));

  return NextResponse.json(rows);
}
