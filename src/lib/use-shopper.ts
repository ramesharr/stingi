import { useRef, useState } from "react";
import { askShopper } from "@/lib/shopper.functions";
import { localDay } from "@/lib/live-types";
import { timeZoneForPostal } from "@/data/places";
import { useSavr, type GrokPick } from "@/lib/savr-store";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function watchAsk(message: string) {
  const match = message.match(
    /\b(?:tell me when|let me know when|alert me when|ping me when|watch)\s+(.+?)\s+(?:is\s+)?(?:under|below|less than|cheaper than)\s*\$?\s*(\d{1,4}(?:\.\d{1,2})?)/i,
  );
  if (!match) return null;
  const query = match[1].replace(/\b(a|an|the|some|my)\b/gi, " ").replace(/\s+/g, " ").trim();
  const under = Number(match[2]);
  if (query.length < 2 || !Number.isFinite(under) || under <= 0 || under > 10000) return null;
  return { query: query.slice(0, 60), under };
}

export function useAskShopper() {
  const [pending, setPending] = useState(false);
  const lock = useRef(false);

  async function ask(message: string) {
    const text = message.trim();
    if (text.length < 2 || lock.current) return;
    lock.current = true;
    setPending(true);
    const state = useSavr.getState();
    const list = state.items.flatMap((item) => {
      const deal = state.deals[item.dealId];
      if (!deal) return [];
      return [{ name: deal.name, merchant: deal.merchant, qty: item.qty, checked: item.checked }];
    });
    const history = state.messages.slice(-6).map((msg) => ({
      role: msg.role,
      text: msg.text.slice(0, 240),
    }));
    const favorites = state.favorites ?? [];
    const watch = watchAsk(text);
    if (watch) {
      state.addWatch({
        id: uid(),
        query: watch.query,
        under: watch.under,
        lastDay: localDay(Date.now(), timeZoneForPostal(state.postal)),
      });
    }
    const key = ["wait17", state.postal, text.toLowerCase(), favorites.join(","), history
      .map((turn) => turn.text.toLowerCase())
      .join("~"), list
      .map((row) => `${row.merchant}:${row.name}:${row.qty}:${row.checked ? 1 : 0}`)
      .join("|")].join("::");
    state.pushMessage({ id: uid(), role: "user", text });
    try {
      const cached = useSavr.getState().cache[key];
      if (cached) {
        for (const pick of cached.picks) useSavr.getState().remember(pick.deal);
        useSavr.getState().pushMessage({
          id: uid(),
          role: "grok",
          text: cached.reply,
          picks: cached.picks,
          table: cached.table,
        });
        return;
      }
      const result = await askShopper({ data: { message: text, postal: state.postal, list, history, favorites } });
      if (!result.ok) {
        useSavr.getState().pushMessage({
          id: uid(),
          role: "grok",
          text: result.error,
          picks: [],
          error: true,
        });
        return;
      }
      const picks: GrokPick[] = result.picks;
      for (const pick of picks) useSavr.getState().remember(pick.deal);
      const reply = watch
        ? `${result.reply} I'll check ${watch.query} once a day and only ping you if it is at or under $${watch.under.toFixed(2)}.`
        : result.reply;
      useSavr.getState().putCache(key, { reply, picks, table: result.table });
      useSavr.getState().pushMessage({ id: uid(), role: "grok", text: reply, picks, table: result.table });
    } catch {
      useSavr.getState().pushMessage({
        id: uid(),
        role: "grok",
        text: "Couldn't reach the shopper. Try again in a moment.",
        picks: [],
        error: true,
      });
    } finally {
      lock.current = false;
      setPending(false);
    }
  }

  return { ask, pending };
}
