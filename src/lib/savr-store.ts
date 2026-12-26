import { create } from "zustand";
import { persist } from "zustand/middleware";
import { placeById, placeFromPostal } from "@/data/places";
import { windowOf, type LiveDeal } from "@/lib/live-types";

export type ListItem = { dealId: string; qty: number; checked: boolean };

export type GrokPick = { id: string; note: string; deal: LiveDeal };

export type GrokMsg =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "grok"; text: string; picks: GrokPick[]; error?: boolean; table?: boolean };

export type CacheEntry = { reply: string; picks: GrokPick[]; table?: boolean };

export type Watch = { id: string; query: string; under: number; lastDay: string };

type State = {
  items: ListItem[];
  deals: Record<string, LiveDeal>;
  messages: GrokMsg[];
  cache: Record<string, CacheEntry>;
  placeId: string;
  postal: string;
  placeLocked: boolean;
  favorites: string[];
  watches: Watch[];
  setPlace: (placeId: string, locked?: boolean) => void;
  setPostal: (postal: string, locked?: boolean) => void;
  remember: (deal: LiveDeal) => void;
  toggle: (deal: LiveDeal) => void;
  swapDeal: (fromId: string, toId: string, qty: number) => void;
  setQty: (dealId: string, qty: number) => void;
  check: (dealId: string, checked: boolean) => void;
  clearChecked: () => void;
  clearStale: () => void;
  clearAll: () => void;
  pushMessage: (msg: GrokMsg) => void;
  clearMessages: () => void;
  putCache: (key: string, entry: CacheEntry) => void;
  toggleFavorite: (merchant: string) => void;
  addWatch: (watch: Watch) => void;
  markWatch: (id: string, day: string) => void;
  removeWatch: (id: string) => void;
  dropExpired: () => void;
};

export function merchantKey(merchant: string) {
  return merchant.trim().toLowerCase();
}

function keepDeals(deals: Record<string, LiveDeal>, items: ListItem[], extra?: LiveDeal) {
  const next = extra ? { ...deals, [extra.id]: extra } : { ...deals };
  const keys = Object.keys(next);
  if (keys.length <= 180) return next;
  const keep = new Set(items.map((item) => item.dealId));
  if (extra) keep.add(extra.id);
  for (const key of keys) {
    if (keep.has(key)) continue;
    delete next[key];
    if (Object.keys(next).length <= 160) break;
  }
  return next;
}

export const useSavr = create<State>()(
  persist(
    (set) => ({
      items: [],
      deals: {},
      messages: [],
      cache: {},
      placeId: "mississauga",
      postal: "L5B2C9",
      placeLocked: false,
      favorites: [],
      watches: [],
      setPlace: (placeId, locked = false) => {
        const place = placeById(placeId);
        set({ placeId: place.id, postal: place.postal, placeLocked: locked });
      },
      setPostal: (postal, locked = false) => {
        const place = placeFromPostal(postal);
        set({
          postal,
          placeLocked: locked,
          placeId: place?.id ?? "",
        });
      },
      remember: (deal) =>
        set((s) => ({
          deals: keepDeals(s.deals, s.items, deal),
        })),
      toggle: (deal) =>
        set((s) => {
          if (s.items.some((item) => item.dealId === deal.id)) {
            return { items: s.items.filter((item) => item.dealId !== deal.id) };
          }
          const items = [...s.items, { dealId: deal.id, qty: 1, checked: false }];
          return { items, deals: keepDeals(s.deals, items, deal) };
        }),
      swapDeal: (fromId, toId, qty) =>
        set((s) => {
          const moving = s.items.find((item) => item.dealId === fromId);
          if (!moving || fromId === toId) return s;
          const nextQty = Math.min(99, Math.max(1, qty || moving.qty));
          if (s.items.some((item) => item.dealId === toId)) {
            return {
              items: s.items
                .filter((item) => item.dealId !== fromId)
                .map((item) => (item.dealId === toId ? { ...item, qty: Math.min(99, item.qty + nextQty) } : item)),
            };
          }
          return {
            items: s.items.map((item) =>
              item.dealId === fromId ? { ...item, dealId: toId, qty: nextQty } : item,
            ),
          };
        }),
      setQty: (dealId, qty) =>
        set((s) => ({
          items: s.items.map((item) =>
            item.dealId === dealId ? { ...item, qty: Math.min(99, Math.max(1, qty)) } : item,
          ),
        })),
      check: (dealId, checked) =>
        set((s) => ({
          items: s.items.map((item) => (item.dealId === dealId ? { ...item, checked } : item)),
        })),
      clearChecked: () => set((s) => ({ items: s.items.filter((item) => !item.checked) })),
      clearStale: () =>
        set((s) => ({
          items: s.items.filter((item) => {
            const deal = s.deals[item.dealId];
            return !!deal && windowOf(deal.validFrom, deal.validTo) === "current";
          }),
        })),
      clearAll: () => set({ items: [] }),
      pushMessage: (msg) => set((s) => ({ messages: [...s.messages, msg].slice(-16) })),
      clearMessages: () => set({ messages: [] }),
      putCache: (key, entry) =>
        set((s) => {
          const next = { ...s.cache, [key]: entry };
          const keys = Object.keys(next);
          if (keys.length > 20) delete next[keys[0]!];
          return { cache: next };
        }),
      toggleFavorite: (merchant) =>
        set((s) => {
          const key = merchantKey(merchant);
          const favorites = s.favorites ?? [];
          return {
            favorites: favorites.includes(key) ? favorites.filter((item) => item !== key) : [...favorites, key],
          };
        }),
      addWatch: (watch) =>
        set((s) => {
          const watches = s.watches ?? [];
          const without = watches.filter((item) => item.query.toLowerCase() !== watch.query.toLowerCase());
          return { watches: [...without, watch].slice(-12) };
        }),
      markWatch: (id, day) =>
        set((s) => ({
          watches: (s.watches ?? []).map((watch) => (watch.id === id ? { ...watch, lastDay: day } : watch)),
        })),
      removeWatch: (id) => set((s) => ({ watches: (s.watches ?? []).filter((watch) => watch.id !== id) })),
      dropExpired: () =>
        set((s) => {
          const dead = new Set(
            Object.values(s.deals)
              .filter((deal) => windowOf(deal.validFrom, deal.validTo) === "expired")
              .map((deal) => deal.id),
          );
          if (!dead.size) return s;
          const deals = { ...s.deals };
          for (const id of dead) delete deals[id];
          return { deals, items: s.items.filter((item) => !dead.has(item.dealId)) };
        }),
    }),
    {
      name: "savr-v2",
      partialize: (s) => ({
        items: s.items,
        deals: s.deals,
        messages: s.messages,
        cache: s.cache,
        placeId: s.placeId,
        postal: s.postal,
        placeLocked: s.placeLocked,
        favorites: s.favorites ?? [],
        watches: s.watches ?? [],
      }),
    },
  ),
);
