"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function AccountNav({
  loggedIn,
  name,
}: {
  loggedIn: boolean;
  name?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("account");
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);

  const tabs = [
    { key: "dashboard", href: "/compte", label: t("dashboardTitle"), icon: "fa-gauge-high" },
    { key: "orders", href: "/compte/mes-commandes", label: t("myOrders"), icon: "fa-box" },
    { key: "profile", href: "/compte/profil", label: t("myProfile"), icon: "fa-user" },
  ];

  function isActive(href: string) {
    if (href === "/compte") return pathname === "/compte";
    return pathname?.startsWith(href) ?? false;
  }

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/account/logout", { method: "POST" });
    window.location.href = `/${locale}/compte/connexion`;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-3">
      <nav className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition ${
              isActive(tab.href)
                ? "bg-primary text-white shadow-sm"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <i className={`fa-solid ${tab.icon}`}></i>
            {tab.label}
          </Link>
        ))}
      </nav>

      {loggedIn ? (
        <div className="flex items-center gap-3">
          {name && (
            <span className="text-xs text-gray-500 hidden sm:block font-medium">
              {t("loggedInAs")} <b>{name}</b>
            </span>
          )}
          <button
            onClick={logout}
            disabled={loggingOut}
            className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-red-500 px-3.5 py-2 rounded-full bg-gray-100 hover:bg-red-50 transition disabled:opacity-50"
          >
            <i className="fa-solid fa-right-from-bracket"></i> {loggingOut ? "…" : t("logout")}
          </button>
        </div>
      ) : (
        <Link
          href="/compte/connexion"
          className="inline-flex items-center gap-2 text-xs font-bold text-white px-4 py-2 rounded-full bg-primary hover:bg-primary-dark transition"
        >
          <i className="fa-solid fa-right-to-bracket"></i> {t("login")}
        </Link>
      )}
    </div>
  );
}
