import { getTranslations } from "next-intl/server";
import { getAccount } from "@/lib/services/account.server";
import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/account/AuthPanel";

export default async function AccountConnectionPage() {
  const t = await getTranslations("account");
  const locale = await getLocale();

  // Already logged in → straight to the dashboard.
  const account = await getAccount();
  if (account) redirect(`/${locale}/compte`);

  return (
    <div className="py-4">
      <div className="text-center mb-8">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-primary/10 text-primary flex items-center justify-center text-3xl mb-4">
          <i className="fa-solid fa-user-circle"></i>
        </div>
        <h1 className="text-2xl md:text-3xl font-bold text-dark">{t("connexionTitle")}</h1>
        <p className="text-gray-500 mt-2 max-w-md mx-auto">{t("connexionSub")}</p>
      </div>
      <AuthPanel />
    </div>
  );
}
