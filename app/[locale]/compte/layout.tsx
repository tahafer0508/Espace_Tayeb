import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { getAccount } from "@/lib/services/account.server";
import { AccountNav } from "@/components/account/AccountNav";

export default async function AccountLayout({ children }: { children: ReactNode }) {
  const t = await getTranslations("account");
  const account = await getAccount();

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Account header band */}
      <div className="bg-dark text-white py-10 relative overflow-hidden">
        <div className="container mx-auto px-4">
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
            <i className="fa-solid fa-user-circle text-primary"></i>
            {t("connexionTitle")}
          </h1>
          <p className="text-gray-300 mt-1 max-w-2xl">{t("connexionSub")}</p>
        </div>
      </div>

      {/* Sub navigation (sticky under the site header) */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-30">
        <div className="container mx-auto px-4">
          <AccountNav loggedIn={Boolean(account)} name={account?.customer.name} />
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">{children}</div>
    </div>
  );
}
