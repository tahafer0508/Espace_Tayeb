"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type CartItem = {
  productId: string;
  code: string;
  name: string;
  unit?: string | null;
  image?: string | null;
  // The displayed / charged unit price (server recomputes on submit).
  priceUnit: number | null; // null = on request
  onRequest?: boolean;
  quantity: number;
  promoApplied?: boolean;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number; // sum of known prices (on-request excluded)
  hasOnRequest: boolean;
  isLoaded: boolean;
  add: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  remove: (productId: string) => void;
  setQty: (productId: string, qty: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "tayeb-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore corrupt storage */
    }
    setIsLoaded(true);
  }, []);

  // Persist on change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* storage full / unavailable */
    }
  }, [items, isLoaded]);

  const add = useCallback((item: Omit<CartItem, "quantity">, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.productId === item.productId);
      if (found) {
        return prev.map((i) =>
          i.productId === item.productId ? { ...i, quantity: i.quantity + qty } : i
        );
      }
      return [...prev, { ...item, quantity: qty }];
    });
  }, []);

  const remove = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => i.productId !== productId)
        : prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i))
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const { count, subtotal, hasOnRequest } = useMemo(() => {
    let count = 0;
    let subtotal = 0;
    let hasOnRequest = false;
    for (const i of items) {
      count += i.quantity;
      if (i.priceUnit != null) subtotal += i.priceUnit * i.quantity;
      else hasOnRequest = true;
    }
    return { count, subtotal: Math.round(subtotal * 100) / 100, hasOnRequest };
  }, [items]);

  const value: CartContextValue = {
    items,
    count,
    subtotal,
    hasOnRequest,
    isLoaded,
    add,
    remove,
    setQty,
    clear,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

export function formatMAD(v: number | null | undefined, locale = "fr-FR"): string {
  if (v == null) return "Sur demande";
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(v);
}
