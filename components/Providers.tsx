"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { menu, priceFor, sizes } from "@/data/menu";
import { sound } from "@/lib/sound";

/* ───────── Smooth scroll ───────── */

const LenisContext = createContext<React.RefObject<Lenis | null>>({ current: null });

export function useScrollTo() {
  const lenis = useContext(LenisContext);
  return useCallback(
    (target: string | number) => {
      if (lenis.current) lenis.current.scrollTo(target, { duration: 1.6, offset: 0 });
      else if (typeof target === "string") document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    },
    [lenis],
  );
}

export function useLenis() {
  return useContext(LenisContext);
}

/* ───────── Cart ───────── */

export type CartLine = { key: string; id: string; size: string; qty: number };

/** A frozen copy of the cart at checkout, shown to the cashier as a receipt. */
export type Receipt = {
  code: string;
  createdAt: number;
  count: number;
  total: number;
  items: { key: string; name: string; size: string; image: string; qty: number; unit: number; total: number }[];
};

type CartState = {
  lines: CartLine[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (id: string, size: string, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  lastAdded: { id: string; at: number } | null;
  receipt: Receipt | null;
  receiptOpen: boolean;
  setReceiptOpen: (v: boolean) => void;
  checkout: () => void;
  newOrder: () => void;
};

const CartContext = createContext<CartState | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <Providers>");
  return ctx;
}

const CART_KEY = "ashtota-cart";
const RECEIPT_KEY = "ashtota-receipt";

export default function Providers({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<CartState["lastAdded"]>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [receiptOpen, setReceiptOpen] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({ duration: 1.25, smoothWheel: !reduce, wheelMultiplier: 0.9 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) setLines(JSON.parse(saved));
      const savedReceipt = localStorage.getItem(RECEIPT_KEY);
      if (savedReceipt) setReceipt(JSON.parse(savedReceipt));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines]);

  useEffect(() => {
    try {
      if (receipt) localStorage.setItem(RECEIPT_KEY, JSON.stringify(receipt));
      else localStorage.removeItem(RECEIPT_KEY);
    } catch {}
  }, [receipt]);

  // Freeze page scroll while the cart drawer or the receipt is open.
  useEffect(() => {
    if (open || receiptOpen) lenisRef.current?.stop();
    else lenisRef.current?.start();
  }, [open, receiptOpen]);

  const add = useCallback((id: string, size: string, qty = 1) => {
    const key = `${id}:${size}`;
    setLines((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l));
      return [...prev, { key, id, size, qty }];
    });
    setLastAdded({ id, at: Date.now() });
    sound.pop(1.2);
    setTimeout(() => sound.chime(), 120);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l))));
  }, []);

  const checkout = useCallback(() => {
    const items = lines.flatMap((l) => {
      const item = menu.find((m) => m.id === l.id);
      const size = sizes.find((s) => s.id === l.size);
      if (!item || !size) return [];
      const unit = priceFor(item, l.size);
      return [{ key: l.key, name: item.name, size: size.label, image: item.image, qty: l.qty, unit, total: unit * l.qty }];
    });
    if (!items.length) return;
    setReceipt({
      // Short and easy to read out loud at the counter.
      code: String(Math.floor(1000 + Math.random() * 9000)),
      createdAt: Date.now(),
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.reduce((n, i) => n + i.total, 0),
      items,
    });
    setOpen(false);
    setReceiptOpen(true);
  }, [lines]);

  const newOrder = useCallback(() => {
    setLines([]);
    setReceipt(null);
    setReceiptOpen(false);
  }, []);

  const value = useMemo<CartState>(() => {
    const count = lines.reduce((n, l) => n + l.qty, 0);
    const total = lines.reduce((sum, l) => {
      const item = menu.find((m) => m.id === l.id);
      return item ? sum + priceFor(item, l.size) * l.qty : sum;
    }, 0);
    return { lines, count, total, open, setOpen, add, setQty, lastAdded, receipt, receiptOpen, setReceiptOpen, checkout, newOrder };
  }, [lines, open, add, setQty, lastAdded, receipt, receiptOpen, checkout, newOrder]);

  return (
    <LenisContext.Provider value={lenisRef}>
      <CartContext.Provider value={value}>{children}</CartContext.Provider>
    </LenisContext.Provider>
  );
}
