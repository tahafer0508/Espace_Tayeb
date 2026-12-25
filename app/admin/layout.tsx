import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "@/app/globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

/**
 * Wrapper for the whole /admin area (both the login page and the protected
 * (admin) group). Provides its own <html>/<body> since it sits outside the
 * i18n [locale] tree.
 */
export default function AdminAreaLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" dir="ltr" className={inter.variable}>
      <body className="bg-gray-50 font-sans text-dark antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
