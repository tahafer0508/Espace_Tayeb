import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/services/admin-guard";
import { LogoutButton } from "./LogoutButton";

/**
 * Shell for the protected admin pages.
 * The requireAdmin() guard redirects to /admin/login when the signed
 * session cookie is missing or expired.
 */
export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-dark text-white flex flex-col">
        <div className="p-5 flex items-center gap-3 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white shadow-md shrink-0">
            <i className="fa-solid fa-shield-halved"></i>
          </div>
          <div className="leading-tight">
            <p className="font-bold">Tayeb Admin</p>
            <p className="text-[11px] text-gray-400">Back-office</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <SideLink href="/admin/commandes" icon="fa-box" label="Commandes" />
          <SideLink href="/admin/produits" icon="fa-tags" label="Produits" />
          <SideLink href="/admin/familles" icon="fa-folder" label="Familles" />
          <SideLink href="/admin/promotions" icon="fa-fire-flame-curved" label="Promotions" />
          <SideLink href="/admin/import" icon="fa-file-import" label="Import Excel" />
          <SideLink href="/admin/messages" icon="fa-envelope" label="Messages" />
        </nav>

        <div className="p-3 border-t border-white/10 space-y-2">
          <a
            href="/fr"
            target="_blank"
            rel="noreferrer"
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/10 transition"
          >
            <i className="fa-solid fa-arrow-up-right-from-square text-xs"></i> Voir le site
          </a>
          <LogoutButton />
        </div>
      </aside>

      {/* Content */}
      <main className="flex-1 min-w-0 overflow-x-auto">
        <div className="max-w-6xl mx-auto p-6 md:p-8">{children}</div>
      </main>
    </div>
  );
}

function SideLink({
  href,
  icon,
  label,
  soon,
}: {
  href: string;
  icon: string;
  label: string;
  soon?: boolean;
}) {
  if (soon) {
    return (
      <div
        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-500 cursor-not-allowed select-none"
        title="Bientôt disponible"
      >
        <i className={`fa-solid ${icon} w-5 text-center`}></i>
        <span className="flex-1">{label}</span>
        <span className="text-[10px] bg-white/10 rounded-full px-2 py-0.5">bientôt</span>
      </div>
    );
  }
  return (
    <a
      href={href}
      className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-300 hover:bg-white/10 hover:text-white transition"
    >
      <i className={`fa-solid ${icon} w-5 text-center`}></i>
      <span className="flex-1">{label}</span>
    </a>
  );
}
