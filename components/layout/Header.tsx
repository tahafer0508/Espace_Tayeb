"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";

import { useCart } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { useAccount } from "@/components/account/useAccount";
import { useState } from "react";

export function Header() {
  const tn = useTranslations("nav");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const { count } = useCart();
  const account = useAccount();
  const [drawer, setDrawer] = useState(false);

  const firstName = account.customer ? account.customer.name.split(" ")[0] : null;

  const switchLocale = (next: string) => {
    const target = pathname ?? "/";
    router.replace(target as never, { locale: next as never });
  };

  const navLinks: Array<{ key: string; href: string; label: string; accent?: boolean; icon?: string }> = [
    { key: "home", href: "/", label: tn("home") },
    { key: "grocery", href: "/catalogue?cat=alimentation", label: tn("grocery") },
    { key: "dairy", href: "/catalogue?cat=farine", label: tn("dairy") },
    { key: "driedFruits", href: "/catalogue?cat=biscuiterie", label: tn("driedFruits") },
    { key: "packaging", href: "/catalogue?cat=serviettes", label: tn("packaging") },
    { key: "promotions", href: "/promotions", label: tn("promotions"), accent: true, icon: "fa-tag" },
  ];

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 md:py-5">
        <div className="flex flex-wrap md:flex-nowrap justify-between items-center gap-4 lg:gap-8">
          {/* Logo */}
          <a href={`/${locale}`} className="text-2xl md:text-3xl font-bold flex items-center gap-2 shrink-0">
            <div className="w-25 h-12 bg-primary text-white rounded-lg flex items-center justify-center shadow-md overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo.png" alt="Tayeb" className="w-full h-full object-contain p-1 bg-white" />
            </div>
            <span className="text-dark tracking-tight">
              {locale === "ar" ? (
                <>
                  <span> تخفيضات </span>
                  <span className="text-primary"> الطيب</span>
                </>
              ) : (
                <>
                  <span>Tayeb</span>
                  <span className="text-primary">Alimentation</span>
                </>
              )}
            </span>
          </a>

          {/* Search bar */}
          <form className="flex-grow order-3 md:order-none w-full md:w-auto" action={`/${locale}/catalogue`} method="get">
            <div className="relative flex w-full max-w-2xl mx-auto shadow-sm rounded-full overflow-hidden border border-gray-200 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 transition-all">
              <input
                name="q"
                type="text"
                placeholder={tCommon("searchPlaceholder")}
                className="w-full py-3 px-6 text-sm text-gray-700 outline-none bg-transparent"
              />
              <button type="submit" className="bg-primary hover:bg-primaryDark text-white px-6 transition flex items-center justify-center" aria-label="Search">
                <i className="fa-solid fa-search"></i>
              </button>
            </div>
          </form>

          {/* Language selector */}
          <div className="order-2 md:order-none shrink-0 flex items-center gap-4">
            <LocaleSwitcher onSwitch={switchLocale} />
            {/* Account */}
            <a href={`/${locale}/compte`} className="flex items-center gap-2 text-gray-700 hover:text-primary transition">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <i className={`fa-solid ${account.loggedIn ? "fa-user-check" : "fa-user"} text-lg`}></i>
              </div>
              <span className="text-sm font-medium hidden lg:block">
                {account.loggedIn && firstName ? (
                  <>
                    {firstName} <span className="text-gray-400 font-normal">· {tCommon("myAccount")}</span>
                  </>
                ) : (
                  tCommon("myAccount")
                )}
              </span>
            </a>
            {/* Cart */}
            <button onClick={() => setDrawer(true)} className="flex items-center gap-3 text-gray-700 hover:text-primary transition relative group">
              <div className="relative w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-primary/10">
                <i className="fa-solid fa-cart-shopping text-lg text-dark group-hover:text-primary transition"></i>
                {count > 0 && (
                  <span className="absolute -top-1 -right-1 bg-secondary text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                    {count}
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Main nav (desktop) */}
        <nav className="hidden md:flex items-center space-x-8 mt-5 pt-4 border-t border-gray-100 rtl:space-x-reverse">
          {navLinks.map((l) => (
            <a
              key={l.key}
              href={`/${locale}${l.href}`}
              className={
                l.accent
                  ? "text-secondary font-bold hover:text-secondaryDark transition pb-1 flex items-center gap-1 ms-auto"
                  : "text-gray-600 font-medium hover:text-primary transition pb-1"
              }
            >
              {l.icon && <i className={`fa-solid ${l.icon}`}></i>} {l.label}
            </a>
          ))}
        </nav>
      </div>

      <CartDrawer open={drawer} onClose={() => setDrawer(false)} />
    </header>
  );
}

function LocaleSwitcher({ onSwitch }: { onSwitch: (locale: string) => void }) {
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="flex items-center cursor-pointer hover:text-primary transition group relative text-gray-700" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1.5">
        <i className="fa-solid fa-globe mr-1.5 rtl:mr-0 rtl:ml-1.5"></i>
        <span className="text-sm font-medium">
          {locale.toUpperCase()} <i className="fa-solid fa-chevron-down ml-1 text-[10px]"></i>
        </span>
      </button>
      {open && (
        <div className="absolute top-full right-0 rtl:left-0 rtl:right-auto mt-3 bg-white text-dark rounded-xl shadow-xl border border-gray-100 py-2 w-36 z-50">
          <button
            onClick={() => onSwitch("fr")}
            className={`w-full px-4 py-2 hover:bg-gray-50 text-sm font-medium flex items-center justify-between ${
              locale === "fr" ? "text-primary" : ""
            }`}
          >
            Français {locale === "fr" && <i className="fa-solid fa-check text-primary text-xs"></i>}
          </button>
          <button
            onClick={() => onSwitch("ar")}
            className={`w-full px-4 py-2 hover:bg-gray-50 text-sm font-medium flex items-center justify-between ${
              locale === "ar" ? "text-primary" : ""
            }`}
          >
            العربية {locale === "ar" && <i className="fa-solid fa-check text-primary text-xs"></i>}
          </button>
        </div>
      )}
    </div>
  );
}

