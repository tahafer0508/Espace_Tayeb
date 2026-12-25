import { prisma } from "@/lib/prisma";
import { OrdersPanel } from "./OrdersPanel";

export const dynamic = "force-dynamic";

type AdminOrderRow = {
  id: string;
  orderNumber: string;
  status: string;
  totalTtc: number;
  createdAt: string;
  exportedAt: string | null;
  paymentMethod: string;
  customer: {
    name: string;
    phone: string;
    address: string | null;
    city: string | null;
  };
  items: Array<{
    code: string;
    name: string;
    family: string;
    quantity: number;
    priceUnit: number;
    totalLine: number;
    promo: boolean;
  }>;
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const status = sp.status;
  const q = sp.q?.trim() || undefined;
  const ref = sp.ref || undefined; // order number highlighted when arriving from the notification email

  const where: Record<string, unknown> = {};
  if (status && status !== "ALL") where.status = status;
  if (q) {
    where.OR = [
      { customer: { name: { contains: q } } },
      { customer: { phone: { contains: q } } },
      { orderNumber: { contains: q.toUpperCase() } },
      { orderNumber: { contains: q.toLowerCase() } },
    ];
  }

  const [orders, counts] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        customer: true,
        items: { include: { product: { include: { category: true } } } },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    prisma.order.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const rows: AdminOrderRow[] = orders.map((o) => ({
    id: o.id,
    orderNumber: o.orderNumber,
    status: o.status,
    totalTtc: Number(o.totalTtc),
    createdAt: o.createdAt.toISOString(),
    exportedAt: o.exportedAt ? o.exportedAt.toISOString() : null,
    paymentMethod: o.paymentMethod,
    customer: {
      name: o.customer.name,
      phone: o.customer.phone,
      address: o.customer.address,
      city: o.customer.city,
    },
    items: o.items.map((it) => ({
      code: it.product.code,
      name: it.product.nameAr,
      family: it.product.category.code,
      quantity: it.quantity,
      priceUnit: Number(it.priceUnit),
      totalLine: Number(it.totalLine),
      promo: Boolean(it.promotionId),
    })),
  }));

  const statusCounts: Record<string, number> = {};
  for (const c of counts) statusCounts[c.status] = c._count._all;
  const totalOrders = counts.reduce((sum, c) => sum + c._count._all, 0);

  return (
    <OrdersPanel
      rows={rows}
      statusCounts={statusCounts}
      totalOrders={totalOrders}
      activeStatus={status ?? "ALL"}
      activeQuery={q}
      highlightRef={ref}
    />
  );
}
