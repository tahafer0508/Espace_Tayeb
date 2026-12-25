"use client";

import React, { useState } from "react";

export default function AdminLoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      // Let the guard on /admin/commandes pass; go straight in.
      window.location.replace("/admin/commandes");
      return;
    }
    const data = await res.json().catch(() => ({}));
    setError(data.error ?? "Échec de la connexion.");
    setLoading(false);
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-primary text-white flex items-center justify-center text-2xl shadow-md mb-4">
            <i className="fa-solid fa-shield-halved"></i>
          </div>
          <h1 className="text-2xl font-bold text-dark">Espace administrateur</h1>
          <p className="text-gray-500 text-sm mt-1">Tayeb Alimentation — accès réservé</p>
        </div>

        <form onSubmit={onSubmit} className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm space-y-5">
          <div>
            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoFocus
              placeholder="••••••••"
              className="w-full p-3.5 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 text-sm font-medium rounded-xl px-4 py-3">
              <i className="fa-solid fa-circle-exclamation mr-2"></i>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-full transition disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <i className="fa-solid fa-spinner fa-spin"></i> Connexion…
              </>
            ) : (
              <>
                <i className="fa-solid fa-right-to-bracket"></i> Se connecter
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
