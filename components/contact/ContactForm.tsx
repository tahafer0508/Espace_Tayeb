"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";

export function ContactForm() {
  const t = useTranslations("contact");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (res.ok) setStatus("success");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Honeypot */}
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />

      <input name="name" required placeholder={t("name")} className="w-full p-4 rounded-xl border border-gray-200 outline-none focus:border-primary" />
      <input name="email" type="email" required placeholder={t("email")} className="w-full p-4 rounded-xl border border-gray-200 outline-none focus:border-primary" />
      <input name="phone" placeholder={t("phone")} className="w-full p-4 rounded-xl border border-gray-200 outline-none focus:border-primary" />
      <input name="subject" placeholder={t("subject")} className="w-full p-4 rounded-xl border border-gray-200 outline-none focus:border-primary" />
      <textarea name="message" required placeholder={t("message")} rows={4} className="w-full p-4 rounded-xl border border-gray-200 outline-none focus:border-primary"></textarea>

      {status === "success" ? (
        <div className="bg-green-50 text-primary p-4 rounded-xl text-center font-bold">
          {t("sent")}
        </div>
      ) : (
        <button
          disabled={status === "loading"}
          type="submit"
          className="w-full bg-primary hover:bg-primaryDark text-white font-bold py-4 rounded-xl transition"
        >
          {status === "loading" ? "..." : t("send")}
        </button>
      )}
    </form>
  );
}
