"use client";

import React, { useState } from "react";

export function LogoutButton() {
  const [busy, setBusy] = useState(false);

  async function onLogout() {
    setBusy(true);
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.replace("/admin/login");
  }

  return (
    <button
      onClick={onLogout}
      disabled={busy}
      className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium bg-secondary/20 text-secondary hover:bg-secondary/30 transition"
    >
      <i className="fa-solid fa-right-from-bracket"></i>
      {busy ? "Déconnexion…" : "Se déconnecter"}
    </button>
  );
}
