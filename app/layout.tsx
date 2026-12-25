import type { ReactNode } from "react";

/**
 * Root layout for the whole app.
 *
 * This project is i18n (next-intl): every customer page renders through
 * app/[locale]/layout.tsx, and the admin pages through app/admin/layout.tsx —
 * each providing its own <html>/<body>. This top-level layout therefore
 * just passes children through (the documented next-intl exception that
 * allows more than one root <html> in the tree).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
