import { NextResponse } from "next/server";
import { getAccount } from "@/lib/services/account.server";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/account/me — current customer + order summary for the dashboard.
 */
export async function GET() {
  const account = await getAccount();
  if (!account) {
    return NextResponse.json({ customer: null, loggedIn: false });
  }

  const { customer } = account;
  const [orders, pending] = await Promise.all([
    prisma.order.count({ where: { customerId: customer.id } }),
    prisma.order.count({
      where: { customerId: customer.id, status: "PENDING" },
    }),
  ]);

  return NextResponse.json({
    loggedIn: true,
    customer,
    stats: { totalOrders: orders, pendingOrders: pending },
  });
}
