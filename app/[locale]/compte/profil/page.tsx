import { getTranslations, getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { getAccount } from "@/lib/services/account.server";
import { ProfilePanel } from "@/components/account/ProfilePanel";

export default async function ProfilePage() {
  const t = await getTranslations("account");
  const locale = await getLocale();
  const account = await getAccount();

  if (!account) redirect(`/${locale}/compte/connexion`);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-dark flex items-center gap-3">
          <i className="fa-solid fa-user-pen text-primary"></i>
          {t("profileTitle")}
        </h1>
        <p className="text-gray-500 mt-1">{t("profileSub")}</p>
      </div>
      <ProfilePanel
        initial={{
          name: account.customer.name,
          phone: account.customer.phone,
          address: account.customer.address,
          city: account.customer.city,
          hasPassword: account.customer.hasPassword,
        }}
      />
    </div>
  );
}
