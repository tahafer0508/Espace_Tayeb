"use client";

import React, { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";

type Mode = "login" | "register";

export function AuthPanel({
  defaultMode,
  showActivationHint,
}: {
  defaultMode?: Mode;
  showActivationHint?: boolean;
}) {
  const t = useTranslations("account");
  const locale = useLocale();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(defaultMode ?? "login");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
    address: "",
    city: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit() {
    setError(null);
    setLoading(true);

    const url = mode === "login" ? "/api/account/login" : "/api/account/register";
    const payload =
      mode === "login"
        ? { phone: form.phone, password: form.password }
        : {
            name: form.name,
            phone: form.phone,
            password: form.password,
            address: form.address,
            city: form.city,
          };

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      window.location.href = `/${locale}/compte`;
      return;
    }

    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      needsActivation?: boolean;
      needsRegister?: boolean;
    };

    if (data.needsActivation) {
      setMode("register");
      setForm((f) => ({ ...f, phone: form.phone }));
      setError(t("errNeedsActivation"));
    } else if (data.needsRegister) {
      setMode("register");
      setError(t("errNoAccount"));
    } else {
      setError(data.error ?? "Erreur");
    }
    setLoading(false);
  }

  return (
    <div className="max-w-md mx-auto">
      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-full p-1 mb-6">
        <button
          onClick={() => setMode("login")}
          className={`flex-1 py-2.5 rounded-full text-sm font-bold transition ${
            mode === "login" ? "bg-white shadow-sm text-primary" : "text-gray-500"
          }`}
        >
          {t("tabLogin")}
        </button>
        <button
          onClick={() => setMode("register")}
          className={`flex-1 py-2.5 rounded-full text-sm font-bold transition ${
            mode === "register" ? "bg-white shadow-sm text-primary" : "text-gray-500"
          }`}
        >
          {t("tabRegister")}
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-sm space-y-4"
      >
        {showActivationHint && mode === "register" && (
          <div className="bg-amber-50 border border-amber-100 text-amber-800 text-xs font-medium rounded-xl p-3">
            <i className="fa-solid fa-circle-info me-2"></i>
            {t("activationHint")}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 text-sm font-medium rounded-xl px-4 py-3">
            <i className="fa-solid fa-circle-exclamation me-2"></i>
            {error}
          </div>
        )}

        {mode === "register" && (
          <Field label={t("name")}>
            <input
              required
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="auth-input"
              placeholder="Moulay Tayeb"
            />
          </Field>
        )}

        <Field label={t("phone")}>
          <input
            required
            name="tel"
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            className="auth-input font-mono"
            placeholder="06 00 00 00 00"
          />
        </Field>

        <Field label={t("password")}>
          <input
            type="password"
            required
            minLength={mode === "register" ? 8 : 1}
            value={form.password}
            onChange={(e) => set("password", e.target.value)}
            className="auth-input"
            placeholder={mode === "register" ? "8 caractères minimum" : "••••••••"}
          />
        </Field>

        {mode === "register" && (
          <div className="grid grid-cols-2 gap-4">
            <Field label={t("city")}>
              <input
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                className="auth-input"
                placeholder="Kénitra"
              />
            </Field>
            <Field label={t("address")}>
              <input
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                className="auth-input"
                placeholder="Zone Industrielle…"
              />
            </Field>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary hover:bg-primary-dark text-white font-bold py-3.5 rounded-full transition disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading ? (
            <i className="fa-solid fa-spinner fa-spin"></i>
          ) : mode === "login" ? (
            <i className="fa-solid fa-right-to-bracket"></i>
          ) : (
            <i className="fa-solid fa-user-plus"></i>
          )}
          {mode === "login" ? t("login") : t("register")}
        </button>

        <p className="text-xs text-gray-500 text-center">
          {mode === "login" ? t("noAccount") : t("haveAccount")}{" "}
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            className="font-bold text-primary hover:underline"
          >
            {mode === "login" ? t("tabRegister") : t("tabLogin")}
          </button>
        </p>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</span>
      {children}
    </label>
  );
}
