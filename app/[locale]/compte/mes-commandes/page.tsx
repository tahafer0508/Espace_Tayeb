import { getTranslations, getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/services/account.server";
import { MyOrdersPanel } from "@/components/account/MyOrdersPanel";

export default async function MyOrdersPage() {
  const t = await getTranslations("account");
  const locale = await getLocale();
  const account = await getAccount();

  if (!account) redirect(`/${locale}/compte/connexion`);

  const labels: Record<string, string> = {
    PENDING: t("st_pending"),
    PREPARING: t("st_preparing"),
    SHIPPED: t("st_shipped"),
    DELIVERED: t("st_delivered"),
    CANCELLED: t("st_cancelled"),
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-dark flex items-center gap-3">
          <i className="fa-solid fa-box text-primary"></i>
          {t("ordersTitle")}
        </h1>
        <p className="text-gray-500 mt-1">{t("ordersSub")}</p>
      </div>

      <MyOrdersPanel labels={labels} />
    </div>
  );
}
