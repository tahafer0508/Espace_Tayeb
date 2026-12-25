"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";

type Initial = {
  name: string;
  phone: string;
  address: string | null;
  city: string | null;
  hasPassword: boolean;
};

export function ProfilePanel({ initial }: { initial: Initial }) {
  const t = useTranslations("account");
  const [name, setName] = useState(initial.name);
  const [address, setAddress] = useState(initial.address ?? "");
  const [city, setCity] = useState(initial.city ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setDone(false);

    const payload: Record<string, string> = { name, address, city };
    if (newPassword) payload.newPassword = newPassword;

    const res = await fetch("/api/account/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setDone(true);
      setNewPassword("");
    } else {
      setError(data.error ?? "Erreur");
    }
    setSaving(false);
  }

  return (
    <form
      onSubmit={submit}
      className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-6"
    >
      {done && (
        <div className="bg-green-50 border border-green-200 text-green-800 text-sm font-medium rounded-xl px-4 py-3 flex items-center gap-2">
          <i className="fa-solid fa-check"></i> {t("saved")}
        </div>
      )}
      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 text-sm font-medium rounded-xl px-4 py-3 flex items-center gap-2">
          <i className="fa-solid fa-circle-exclamation"></i> {error}
        </div>
      )}

      {/* Contact info */}
      <section>
        <h2 className="text-lg font-bold text-dark mb-4 flex items-center gap-2">
          <i className="fa-solid fa-address-book text-primary"></i> {t("contactInfo")}
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t("phoneReadonly")}</label>
            <input
              value={initial.phone}
              readOnly
              className="auth-input bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t("name")}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="auth-input"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t("city")}</label>
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="auth-input"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t("address")}</label>
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="auth-input"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Password */}
      <section>
        <h2 className="text-lg font-bold text-dark mb-1 flex items-center gap-2">
          <i className="fa-solid fa-key text-primary"></i> {t("changePassword")}
        </h2>
        <p className="text-xs text-gray-500 mb-4">{t("passwordHint")}</p>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">{t("newPassword")}</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={newPassword ? 8 : 1}
            className="auth-input"
            placeholder={initial.hasPassword ? "••••••••" : "Définir un mot de passe"}
          />
        </div>
      </section>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto bg-primary hover:bg-primary-dark text-white font-bold py-3.5 px-8 rounded-full transition disabled:opacity-60"
        >
          {saving ? (
            <i className="fa-solid fa-spinner fa-spin"></i>
          ) : (
            <i className="fa-solid fa-floppy-disk"></i>
          )}
          {t("save")}
        </button>
      </div>
    </form>
  );
}
