import { useEffect, useState } from "react";
import { summarizeStore } from "@/lib/shopper.functions";
import type { LiveDeal } from "@/lib/live-types";

const cache = new Map<string, string>();

export function useStoreNote(
  postal: string,
  merchant: string,
  deals: LiveDeal[],
  preview: boolean,
  enabled: boolean,
) {
  const ids = deals
    .slice(0, 8)
    .map((deal) => deal.id)
    .join(",");
  const key = `${postal}|${merchant}|${preview ? "p" : "c"}|${ids}`;
  const [text, setText] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ready">("idle");

  useEffect(() => {
    if (!enabled || !ids) {
      setText("");
      setStatus("idle");
      return;
    }
    const hit = cache.get(key);
    if (hit) {
      setText(hit);
      setStatus("ready");
      return;
    }
    let cancel = false;
    setStatus("loading");
    setText("");
    const slim = deals.slice(0, 8).map((deal) => ({
      name: deal.name,
      price: deal.price,
      regular: deal.regular,
      percent: deal.percent,
      story: deal.story,
      validFrom: deal.validFrom,
      validTo: deal.validTo,
    }));
    void summarizeStore({ data: { postal, merchant, preview, deals: slim } })
      .then((result) => {
        if (cancel) return;
        if (result.ok && result.summary) {
          cache.set(key, result.summary);
          setText(result.summary);
          setStatus("ready");
          return;
        }
        setStatus("idle");
      })
      .catch(() => {
        if (!cancel) setStatus("idle");
      });
    return () => {
      cancel = true;
    };
  }, [key, enabled, ids, postal, merchant, preview, deals]);

  return { text, status };
}
