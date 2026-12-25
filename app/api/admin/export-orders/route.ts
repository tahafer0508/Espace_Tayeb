import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyAdminSession, COOKIE_NAME } from "@/lib/services/admin-auth";
import { prisma } from "@/lib/prisma";
import { exportOrdersExcel, markExported } from "@/lib/services/excel.service";

function parseFilters(req: Request) {
  const url = new URL(req.url);
  const statusRaw = url.searchParams.get("status") || "";
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");

  const status = statusRaw && statusRaw !== "ALL" ? statusRaw : undefined;
  const fromDate = from ? new Date(from) : undefined;
  let toDate: Date | undefined;
  if (to) {
    toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);
  }

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (fromDate || toDate) {
    where.createdAt = {
      ...(fromDate ? { gte: fromDate } : {}),
      ...(toDate ? { lte: toDate } : {}),
    };
  }

  return { status, fromDate, toDate, where };
}

/**
 * GET /api/admin/export-orders?status=PENDING&from=2026-01-01&to=2026-12-31
 * Requires a valid admin session. Returns an .xlsx workbook (one line per
 * ordered article) ready to import into the commercial-management app.
 * After a successful download the involved orders are marked "exported".
 */
export async function GET(req: Request) {
  const jar = await cookies();
  if (!verifyAdminSession(jar.get(COOKIE_NAME)?.value)) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  const { status, fromDate, toDate, where } = parseFilters(req);

  // Fetch ids first so we can mark the exported set after the download.
  const ids = (
    await prisma.order.findMany({ where, select: { id: true } })
  ).map((o) => o.id);

  const buffer = await exportOrdersExcel({
    status,
    from: fromDate,
    to: toDate,
  });

  if (ids.length > 0) await markExported(ids);

  const stamp = new Date().toISOString().slice(0, 10);
  const filename = `commandes-tayeb-${stamp}.xlsx`;

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
