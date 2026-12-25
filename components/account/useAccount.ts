"use client";

import { useEffect, useState } from "react";

export type AccountState = {
  loggedIn: boolean;
  customer: {
    name: string;
    phone: string;
    city: string | null;
    address: string | null;
  } | null;
};

/**
 * Client-side mirror of the logged-in customer session.
 * Polls /api/account/me once on mount; safe when no session exists.
 */
export function useAccount(): AccountState {
  const [state, setState] = useState<AccountState>({
    loggedIn: false,
    customer: null,
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/account/me")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setState({
          loggedIn: Boolean(data?.loggedIn),
          customer: data?.customer ? { ...data.customer } : null,
        });
      })
      .catch(() => {
        /* no session */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
