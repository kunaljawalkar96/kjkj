"use client";
// App-wide state: active flavour, hero product, customizer and the shopping bag.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { FLAVOURS, MENU, MILKS, SIGNATURE, SIZES, TOPPINGS, SizeId, itemById } from "./data";

export type Config = {
  itemId: string; size: SizeId; milk: string; ice: string; sweet: string;
  toppings: string[]; qty: number;
};
export type Line = Config & { key: string; unit: number };

export function unitPrice(c: Omit<Config, "qty">) {
  const item = itemById(c.itemId);
  let p = item.price + (SIZES.find((s) => s.id === c.size)?.delta ?? 0);
  if (item.milk) p += MILKS.find((m) => m.id === c.milk)?.delta ?? 0;
  for (const t of c.toppings) p += TOPPINGS.find((x) => x.id === t)?.delta ?? 0;
  return Math.round(p * 100) / 100;
}

export const defaultConfig = (itemId: string, size: SizeId = "M"): Config => ({
  itemId, size, milk: "whole", ice: "Regular", sweet: "50%", toppings: [], qty: 1,
});

type Store = {
  active: number; setActive: (i: number) => void;
  heroItemId: string; setHeroItemId: (id: string) => void;
  heroSize: SizeId; setHeroSize: (s: SizeId) => void;
  requestFlavour: { index: number; nonce: number } | null;
  goToItem: (itemId: string) => void;
  customizing: Config | null; openCustomizer: (c: Config) => void; closeCustomizer: () => void;
  lines: Line[]; addLine: (c: Config) => void; setQty: (key: string, q: number) => void; removeLine: (key: string) => void; clear: () => void;
  bagOpen: boolean; setBagOpen: (b: boolean) => void;
  count: number; subtotal: number;
};

const Ctx = createContext<Store | null>(null);
const KEY = "sip-theory-bag-v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [active, setActiveRaw] = useState(0);
  const [heroItemId, setHeroItemId] = useState(SIGNATURE[FLAVOURS[0].id]);
  const [heroSize, setHeroSize] = useState<SizeId>("M");
  const [requestFlavour, setRequest] = useState<Store["requestFlavour"]>(null);
  const [customizing, setCustomizing] = useState<Config | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [bagOpen, setBagOpen] = useState(false);

  // Restore bag (per-browser convenience only; safe if storage is unavailable).
  useEffect(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) setLines(JSON.parse(raw)); } catch {}
  }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {} }, [lines]);

  // When the hero settles on a flavour, show its signature drink unless a menu pick already matches.
  const setActive = useCallback((i: number) => {
    setActiveRaw(i);
    setHeroItemId((cur) => (itemById(cur).flavourId === FLAVOURS[i].id ? cur : SIGNATURE[FLAVOURS[i].id]));
  }, []);

  const goToItem = useCallback((itemId: string) => {
    const item = itemById(itemId);
    const index = FLAVOURS.findIndex((f) => f.id === item.flavourId);
    setHeroItemId(itemId);
    setRequest({ index, nonce: Date.now() });
  }, []);

  const addLine = useCallback((c: Config) => {
    const { qty, ...rest } = c;
    const key = JSON.stringify({ ...rest, toppings: [...rest.toppings].sort() });
    const unit = unitPrice(rest);
    setLines((ls) => {
      const found = ls.find((l) => l.key === key);
      if (found) return ls.map((l) => (l.key === key ? { ...l, qty: Math.min(20, l.qty + qty) } : l));
      return [...ls, { ...c, key, unit }];
    });
  }, []);

  const value = useMemo<Store>(() => {
    const count = lines.reduce((a, l) => a + l.qty, 0);
    const subtotal = Math.round(lines.reduce((a, l) => a + l.qty * l.unit, 0) * 100) / 100;
    return {
      active, setActive, heroItemId, setHeroItemId, heroSize, setHeroSize, requestFlavour, goToItem,
      customizing, openCustomizer: setCustomizing, closeCustomizer: () => setCustomizing(null),
      lines, addLine,
      setQty: (key, q) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(20, q)) } : l))),
      removeLine: (key) => setLines((ls) => ls.filter((l) => l.key !== key)),
      clear: () => setLines([]),
      bagOpen, setBagOpen, count, subtotal,
    };
  }, [active, setActive, heroItemId, heroSize, requestFlavour, goToItem, customizing, lines, addLine, bagOpen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside provider");
  return s;
};

export const menuForFlavour = (fid: string) => MENU.filter((m) => m.flavourId === fid);
