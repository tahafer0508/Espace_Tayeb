import { getTranslations, getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAccount } from "@/lib/services/account.server";
import { Link } from "@/i18n/navigation";

export default async function AccountDashboardPage() {
  const t = await getTranslations("account");
  const locale = await getLocale();
  const account = await getAccount();

  // Not logged in: redirect to the login/register page.
  if (!account) {
    redirect(`/${locale}/compte/connexion`);
  }

  const customer = account.customer;

  const [totalOrders, pendingOrders, lastOrder] = await Promise.all([
    prisma.order.count({ where: { customerId: customer.id } }),
    prisma.order.count({ where: { customerId: customer.id, status: "PENDING" } }),
    prisma.order.findFirst({
      where: { customerId: customer.id },
      orderBy: { createdAt: "desc" },
      select: { orderNumber: true, totalTtc: true, status: true, createdAt: true },
    }),
  ]);

  const stats = [
    {
      icon: "fa-box",
      label: t("statOrders"),
      value: String(totalOrders),
      tone: "text-dark",
    },
    {
      icon: "fa-hourglass-half",
      label: t("statPending"),
      value: String(pendingOrders),
      tone: pendingOrders > 0 ? "text-secondary" : "text-dark",
    },
    {
      icon: "fa-receipt",
      label: t("statLast"),
      value: lastOrder ? lastOrder.orderNumber : "—",
      tone: "text-dark",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Welcome card */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center gap-6">
        <div className="w-16 h-16 rounded-full bg-primary/10 text-primary flex items-center justify-center text-2xl shrink-0">
          <i className="fa-solid fa-user-circle"></i>
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-xl md:text-2xl font-bold text-dark">
            {t("welcome")} {customer.name.split(" ")[0]} 👋
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {customer.phone}
            {(customer.city || customer.address) && (
              <span> · {[customer.address, customer.city].filter(Boolean).join(", ")}</span>
            )}
          </p>
          <p className="text-xs text-gray-400 mt-2">
            {t("since")} {new Date(customer.createdAt).toLocaleDateString(locale === "ar" ? "ar" : "fr-FR")}
          </p>
        </div>
        <Link
          href="/compte/connexion"
          className="hidden"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <i className={`fa-solid ${s.icon}`}></i>
              </div>
              <div>
                <p className={`text-2xl font-black ${s.tone}`}>{s.value}</p>
                <p className="text-xs font-semibold text-gray-500">{s.label}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/commande"
          className="group bg-primary hover:bg-primary-dark text-white rounded-2xl p-6 shadow-sm transition"
        >
          <i className="fa-solid fa-cart-plus text-2xl mb-3 block"></i>
          <p className="font-bold text-lg">{t("newOrder")}</p>
          <p className="text-sm text-white/80 mt-1">
            {lastOrder ? `${lastOrder.orderNumber} · ${Number(lastOrder.totalTtc).toFixed(2)} DH` : t("viewOrders")}
          </p>
        </Link>

        <Link
          href="/compte/mes-commandes"
          className="group bg-white border border-gray-100 hover:border-primary rounded-2xl p-6 shadow-sm transition"
        >
          <i className="fa-solid fa-box text-2xl text-primary mb-3 block group-hover:scale-110 transition-transform"></i>
          <p className="font-bold text-lg text-dark">{t("myOrders")}</p>
          <p className="text-sm text-gray-500 mt-1">{t("viewOrders")}</p>
        </Link>

        <Link
          href="/compte/profil"
          className="group bg-white border border-gray-100 hover:border-primary rounded-2xl p-6 shadow-sm transition"
        >
          <i className="fa-solid fa-user-pen text-2xl text-primary mb-3 block group-hover:scale-110 transition-transform"></i>
          <p className="font-bold text-lg text-dark">{t("myProfile")}</p>
          <p className="text-sm text-gray-500 mt-1">{t("profileSub")}</p>
        </Link>
      </div>
    </div>
  );
}
