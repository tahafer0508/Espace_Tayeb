"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export type PanelMessageRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  read: boolean;
  createdAt: string;
};

type Props = {
  rows: PanelMessageRow[];
  unreadCount: number;
  unreadOnly: boolean;
};

export function MessagesPanel({ rows, unreadCount, unreadOnly }: Props) {
  const router = useRouter();
  const [flash, setFlash] = useState<{ ok: boolean; msg: string } | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  function notify(msg: string, ok = true) {
    setFlash({ ok, msg });
    setTimeout(() => setFlash(null), 3000);
  }

  async function toggleRead(row: PanelMessageRow) {
    const res = await fetch(`/api/admin/messages/${row.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read: !row.read }),
    });
    if (res.ok) {
      notify(row.read ? "Message remis en non lu." : "Message marqué comme lu.");
      router.refresh();
    } else {
      notify("Impossible de mettre à jour le message.", false);
    }
  }

  async function remove(row: PanelMessageRow) {
    if (!confirm(`Supprimer le message de « ${row.name} » ?`)) return;
    const res = await fetch(`/api/admin/messages/${row.id}`, { method: "DELETE" });
    if (res.ok) {
      notify("Message supprimé.");
      router.refresh();
    } else {
      notify("Impossible de supprimer le message.", false);
    }
  }

  function filterLink(only: boolean) {
    return `/admin/messages${only ? "?filter=unread" : ""}`;
  }

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-dark">Messages</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {unreadCount} message{unreadCount > 1 ? "s" : ""} non lu{unreadCount > 1 ? "s" : ""}
          </p>
        </div>
      </div>

      {flash && (
        <div
          className={`border text-sm font-medium rounded-xl px-4 py-3 mb-4 flex items-center gap-2 ${
            flash.ok ? "bg-green-50 border-green-200 text-green-800" : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <i className={`fa-solid ${flash.ok ? "fa-check" : "fa-triangle-exclamation"}`}></i>
          {flash.msg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <a
          href={filterLink(false)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition ${
            !unreadOnly ? "bg-primary text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Tous
        </a>
        <a
          href={filterLink(true)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition ${
            unreadOnly ? "bg-primary text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
          }`}
        >
          Non lus
          {unreadCount > 0 && (
            <span className={`text-xs ${unreadOnly ? "bg-white/20" : "bg-white"} rounded-full px-2 py-0.5`}>
              {unreadCount}
            </span>
          )}
        </a>
      </div>

      {/* Messages list */}
      {rows.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl p-16 text-center">
          <i className="fa-solid fa-envelope-open text-4xl text-gray-300 mb-4"></i>
          <p className="text-gray-500 font-medium">
            {unreadOnly ? "Aucun message non lu." : "Aucun message pour le moment."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((m) => (
            <div
              key={m.id}
              className={`bg-white border rounded-2xl shadow-sm overflow-hidden ${
                !m.read ? "border-primary/40 ring-1 ring-primary/10" : "border-gray-100"
              }`}
            >
              <div className="p-5">
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {!m.read && (
                        <span className="w-2.5 h-2.5 rounded-full bg-primary shrink-0" title="Non lu"></span>
                      )}
                      <span className="font-bold text-dark text-sm">{m.name}</span>
                      <a
                        href={`mailto:${m.email}`}
                        className="text-xs text-primary hover:underline font-medium"
                      >
                        {m.email}
                      </a>
                      {m.phone && (
                        <span className="font-mono text-xs text-gray-400">{m.phone}</span>
                      )}
                    </div>
                    {m.subject && <p className="text-sm font-medium text-gray-700 mt-1">{m.subject}</p>}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(m.createdAt).toLocaleString("fr-FR", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => setExpanded(expanded === m.id ? null : m.id)}
                      className="text-sm font-bold px-3.5 py-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-primary/10 hover:text-primary transition"
                    >
                      <i className={`fa-solid fa-chevron-${expanded === m.id ? "up" : "down"} mr-1.5 text-xs`}></i>
                      {expanded === m.id ? "Réduire" : "Lire"}
                    </button>
                    <button
                      onClick={() => toggleRead(m)}
                      className="text-sm font-bold px-3.5 py-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-green-600 transition"
                      title={m.read ? "Marquer comme non lu" : "Marquer comme lu"}
                    >
                      <i className={`fa-regular fa-circle-${m.read ? "check text-green-600" : "dot"}`}></i>
                    </button>
                    <button
                      onClick={() => remove(m)}
                      className="w-9 h-9 rounded-xl bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500 transition"
                      title="Supprimer"
                    >
                      <i className="fa-solid fa-trash text-sm"></i>
                    </button>
                  </div>
                </div>

                {expanded === m.id && (
                  <div className="mt-4 border-t border-gray-100 pt-4">
                    <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed max-w-3xl">{m.message}</p>
                    <div className="flex gap-3 mt-4">
                      <a
                        href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject ?? m.name}`)}`}
                        className="inline-flex items-center gap-2 text-sm font-bold text-white bg-primary hover:bg-primary-dark px-4 py-2.5 rounded-xl transition"
                      >
                        <i className="fa-regular fa-paper-plane"></i> Répondre
                      </a>
                      {m.phone && (
                        <a
                          href={`https://wa.me/${m.phone.replace(/\D/g, "")}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-bold text-white bg-green-500 hover:bg-green-600 px-4 py-2.5 rounded-xl transition"
                        >
                          <i className="fa-brands fa-whatsapp"></i> WhatsApp
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
