import type { Order, Customer } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Admin notification email (Gmail / SMTP), feature-flagged.
 *
 * Disabled until credentials are provided in .env:
 *   ADMIN_NOTIFY_EMAIL, ADMIN_NOTIFY_EMAIL_ENABLED, SMTP_USER, SMTP_PASS
 *
 * The order is ALWAYS persisted first; a failing email only means
 * `notificationSent` stays false so admin can retry from /admin.
 */
export async function sendAdminOrderEmail(
  order: Order,
  customer: Customer,
  lines: Array<{ code: string; name: string; quantity: number; priceUnit: number; promoApplied: boolean }>,
  totalTtc: number
): Promise<boolean> {
  const enabled =
    process.env.ADMIN_NOTIFY_EMAIL_ENABLED === "true" &&
    Boolean(process.env.ADMIN_NOTIFY_EMAIL);

  if (!enabled) {
    console.log("[email] admin notification disabled (feature flag / no credentials). Order stored, email skipped.");
    return false;
  }

  const nodemailer = (await import("nodemailer")).default;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const linesHtml = lines
    .map(
      (l) =>
        `<tr>
          <td>${l.code}</td>
          <td>${l.name}</td>
          <td style="text-align:center">${l.quantity}</td>
          <td style="text-align:right">${l.priceUnit.toFixed(2)}</td>
          <td>${l.promoApplied ? "Oui" : "—"}</td>
        </tr>`
    )
    .join("");

  const html = `
    <h2>Nouvelle commande ${order.orderNumber}</h2>
    <p><strong>Statut :</strong> ${order.status}</p>
    <p><strong>Date :</strong> ${new Date(order.createdAt).toLocaleString("fr-FR")}</p>
    <hr/>
    <p><strong>Client :</strong> ${customer.name}</p>
    <p><strong>Téléphone :</strong> ${customer.phone}</p>
    ${customer.address ? `<p><strong>Adresse :</strong> ${customer.address}${customer.city ? ", " + customer.city : ""}</p>` : ""}
    <hr/>
    <table border="1" cellpadding="6" style="border-collapse:collapse;font-size:14px">
      <thead>
        <tr><th>Réf</th><th>Désignation</th><th>Qté</th><th>Prix unit TTC</th><th>Promo</th></tr>
      </thead>
      <tbody>${linesHtml}</tbody>
    </table>
    <p style="text-align:right"><strong>Total TTC : ${totalTtc.toFixed(2)} DH</strong></p>
    <p><a href="${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/admin/commandes?ref=${order.orderNumber}">Voir la commande</a></p>
  `;

  const info = await transporter.sendMail({
    from: `"Tayeb Alimentation" <${process.env.SMTP_USER}>`,
    to: process.env.ADMIN_NOTIFY_EMAIL,
    subject: `Nouvelle commande ${order.orderNumber} — Tayeb Alimentation`,
    html,
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { notificationSent: true },
  });

  return Boolean(info.accepted);
}
