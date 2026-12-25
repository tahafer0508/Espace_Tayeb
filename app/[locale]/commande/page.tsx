import { getTranslations } from "next-intl/server";
import { getAccount } from "@/lib/services/account.server";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export default async function CheckoutPage() {
  const t = await getTranslations("command");
  const account = await getAccount();

  const initial = account
    ? {
        name: account.customer.name,
        phone: account.customer.phone,
        city: account.customer.city ?? "",
        address: account.customer.address ?? "",
      }
    : undefined;

  const loggedIn = Boolean(account);

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-2">{t("title")}</h1>
        {loggedIn && (
          <p className="text-sm text-gray-500 mb-6 flex items-center gap-2">
            <i className="fa-solid fa-circle-check text-primary"></i>
            Commande rattachée à votre compte : <b>{account?.customer.name}</b>
          </p>
        )}
        <CheckoutForm initial={initial} />
      </div>
    </div>
  );
}
