import { useEffect, useRef } from "react";
import { timeZoneForPostal } from "@/data/places";
import { searchDeals } from "@/lib/flyer.functions";
import { localDay, windowOf } from "@/lib/live-types";
import { useSavr } from "@/lib/savr-store";
import { money } from "@/lib/utils";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function useWatchChecks(postal: string) {
  const watches = useSavr((s) => s.watches ?? []);
  const started = useRef("");
  const today = localDay(Date.now(), timeZoneForPostal(postal || "L5B2C9"));
  const dueIds = watches
    .filter((watch) => watch.lastDay !== today)
    .map((watch) => watch.id)
    .join("|");

  useEffect(() => {
    if (!postal || !dueIds || started.current === `${postal}:${dueIds}`) return;
    started.current = `${postal}:${dueIds}`;
    const due = (useSavr.getState().watches ?? []).filter((watch) => watch.lastDay !== today);
    for (const watch of due) useSavr.getState().markWatch(watch.id, today);
    void (async () => {
      for (const watch of due) {
        try {
          const result = await searchDeals({ data: { postal, query: watch.query } });
          if (!result.ok) continue;
          const hit = result.deals
            .filter(
              (deal) =>
                deal.price != null &&
                deal.price <= watch.under &&
                windowOf(deal.validFrom, deal.validTo) === "current" &&
                !deal.online,
            )
            .sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9))[0];
          if (!hit) continue;
          useSavr.getState().remember(hit);
          useSavr.getState().pushMessage({
            id: uid(),
            role: "grok",
            text: `${watch.query} is ${money(hit.price ?? 0)} at ${hit.merchant}. That is at or under ${money(watch.under)}.`,
            picks: [{ id: hit.id, note: "Watch hit", deal: hit }],
          });
        } catch {
          /* the next open tries again only if the day stamp was not saved */
        }
      }
    })();
  }, [postal, dueIds, today]);
}
