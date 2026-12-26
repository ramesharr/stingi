import { useState } from "react";
import { Check, Minus, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { SPLIT_PROMPT } from "@/lib/prompts";
import { useSavr } from "@/lib/savr-store";
import type { LiveDeal } from "@/lib/live-types";
import { opensPhrase, windowOf } from "@/lib/live-types";
import { timeZoneForPostal } from "@/data/places";
import { priceBasket } from "@/lib/shopper.functions";
import { compareKey, priceLabel, sameMeasure, unitRead } from "@/lib/unit";
import { money } from "@/lib/utils";

export function ListView({
  onOpenDeal,
  onAsk,
  pending,
}: {
  onOpenDeal: (deal: LiveDeal) => void;
  onAsk: (message: string) => void;
  pending: boolean;
}) {
  const items = useSavr((s) => s.items);
  const deals = useSavr((s) => s.deals);
  const check = useSavr((s) => s.check);
  const setQty = useSavr((s) => s.setQty);
  const toggle = useSavr((s) => s.toggle);
  const clearChecked = useSavr((s) => s.clearChecked);
  const clearStale = useSavr((s) => s.clearStale);
  const clearAll = useSavr((s) => s.clearAll);
  const zone = timeZoneForPostal(useSavr((s) => s.postal));
  const postal = useSavr((s) => s.postal);
  const watches = useSavr((s) => s.watches ?? []);
  const removeWatch = useSavr((s) => s.removeWatch);
  const remember = useSavr((s) => s.remember);
  const swapDeal = useSavr((s) => s.swapDeal);
  const [pricing, setPricing] = useState(false);

  const rows = items.flatMap((item) => {
    const deal = deals[item.dealId];
    return deal ? [{ item, deal }] : [];
  });
  const openRows = rows.filter((row) => !row.item.checked);
  const spend = openRows.reduce((sum, row) => sum + (row.deal.price ?? 0) * row.item.qty, 0);
  const was = openRows.reduce((sum, row) => {
    const regular =
      row.deal.regular && row.deal.price && row.deal.regular > row.deal.price
        ? row.deal.regular
        : (row.deal.price ?? 0);
    return sum + regular * row.item.qty;
  }, 0);
  const bought = rows.some((row) => row.item.checked);
  const stale = rows.filter((row) => windowOf(row.deal.validFrom, row.deal.validTo) !== "current").length;
  const merchants = [...new Set(rows.map((row) => row.deal.merchant))];

  async function reprice() {
    if (pricing || !openRows.length) return;
    setPricing(true);
    try {
      const result = await priceBasket({
        data: {
          postal,
          lines: openRows.map((row) => ({
            name: row.deal.name,
            qty: row.item.qty,
            pre: row.deal.pre,
            post: row.deal.post,
          })),
        },
      });
      if (!result.ok) {
        toast(result.error);
        return;
      }
      let moved = 0;
      openRows.forEach((row, index) => {
        const next = result.rows[index]?.deal;
        if (!next || next.id === row.deal.id) return;
        if (!sameMeasure(row.deal, next)) return;
        if (compareKey(next) + 0.05 >= compareKey(row.deal)) return;
        remember(next);
        swapDeal(row.deal.id, next.id, row.item.qty);
        moved += 1;
      });
      toast(moved ? `Moved ${moved} ${moved === 1 ? "item" : "items"} to a cheaper store.` : "This list is already at the cheapest flyer prices.");
    } catch {
      toast("Couldn't price the list. Try again.");
    } finally {
      setPricing(false);
    }
  }

  if (!rows.length) {
    return (
      <div className="pt-5 md:pt-8">
        <h1 className="font-display text-4xl leading-none">Your list</h1>
        <WatchList watches={watches} onRemove={removeWatch} />
        <div className="mt-6 rounded-3xl border border-line px-5 py-8">
          <h2 className="font-display text-3xl">Nothing clipped yet</h2>
          <p className="mt-2 max-w-md text-sm text-muted">
            Search a product or open a flyer, then add the price. Grok can split the trip once
            something is on the list.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-5 md:pt-8">
      <h1 className="font-display text-4xl leading-none">Your list</h1>
      <div className="mt-5 rounded-3xl bg-paper p-5 text-ink">
        <p className="text-xs font-medium uppercase tracking-widest text-ink/60">Still to buy</p>
        <p className="mt-2 font-display text-5xl leading-none tabular-nums">{money(spend)}</p>
        {was > spend ? (
          <p className="mt-2 text-sm text-ink/70">{money(was - spend)} under the printed regular</p>
        ) : (
          <p className="mt-2 text-sm text-ink/70">Live flyer prices</p>
        )}
        <button
          type="button"
          disabled={pending || pricing || openRows.length === 0}
          onClick={() => void reprice()}
          className="mt-4 h-12 w-full rounded-full bg-surface-2 text-sm font-semibold text-ink disabled:opacity-40"
        >
          {pricing ? "Checking this week's prices…" : "Price this week"}
        </button>
        <button
          type="button"
          disabled={pending || openRows.length === 0}
          onClick={() => onAsk(SPLIT_PROMPT)}
          className="mt-2 h-12 w-full rounded-full bg-accent text-sm font-semibold text-accent-ink disabled:opacity-40"
        >
          Plan the trip with Grok
        </button>
      </div>
      {bought || stale || rows.length ? (
        <div className="mt-3 flex flex-wrap gap-x-4">
          {bought ? (
            <button type="button" onClick={clearChecked} className="h-11 text-sm font-medium text-muted">
              Remove bought
            </button>
          ) : null}
          {stale ? (
            <button
              type="button"
              onClick={() => {
                clearStale();
                toast(stale === 1 ? "Removed 1 deal that isn't on sale." : `Removed ${stale} deals that aren't on sale.`);
              }}
              className="h-11 text-sm font-medium text-muted"
            >
              Clear inactive
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              clearAll();
              toast("List cleared.");
            }}
            className="h-11 text-sm font-medium text-muted"
          >
            Clear all
          </button>
        </div>
      ) : null}
      <WatchList watches={watches} onRemove={removeWatch} />
      {merchants.map((merchant) => {
        const group = rows.filter((row) => row.deal.merchant === merchant);
        const sub = group
          .filter((row) => !row.item.checked)
          .reduce((sum, row) => sum + (row.deal.price ?? 0) * row.item.qty, 0);
        return (
          <section key={merchant} className="mt-6">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-brand text-2xl font-semibold">{merchant}</h2>
              <span className="text-sm text-muted tabular-nums">{money(sub)}</span>
            </div>
            <div className="mt-2 flex flex-col gap-3">
              {group.map((row) => (
                <article key={row.item.dealId} className="rounded-2xl bg-surface p-3">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      aria-label={row.item.checked ? "Mark not bought" : "Mark bought"}
                      aria-pressed={row.item.checked}
                      onClick={() => check(row.item.dealId, !row.item.checked)}
                      className="grid size-11 shrink-0 place-items-center rounded-full border border-line"
                    >
                      {row.item.checked ? <Check className="size-5 text-accent" /> : null}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDeal(row.deal)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span
                        className={
                          row.item.checked
                            ? "block truncate font-medium line-through opacity-60"
                            : "block truncate font-medium"
                        }
                      >
                        {row.deal.name}
                      </span>
                      <span className="block truncate text-sm text-muted">
                        {windowOf(row.deal.validFrom, row.deal.validTo) === "preview"
                          ? `Opens ${opensPhrase(row.deal.validFrom, Date.now(), zone)} · wait to buy`
                          : row.deal.online
                            ? "Online"
                            : "Flyer"}
                      </span>
                    </button>
                    <div className="text-right">
                      <div className="font-display text-xl leading-none tabular-nums">
                        {row.deal.price != null ? money(row.deal.price * row.item.qty) : "—"}
                      </div>
                      {unitRead(row.deal).label ? (
                        <div className="mt-1 text-xs text-muted">{priceLabel(row.deal.price, unitRead(row.deal))}</div>
                      ) : null}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={row.item.qty <= 1}
                        onClick={() => setQty(row.item.dealId, row.item.qty - 1)}
                        className="grid size-11 place-items-center rounded-full bg-surface-2 disabled:opacity-40"
                      >
                        <Minus className="size-4" />
                      </button>
                      <span className="w-6 text-center tabular-nums">{row.item.qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQty(row.item.dealId, row.item.qty + 1)}
                        className="grid size-11 place-items-center rounded-full bg-surface-2"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggle(row.deal)}
                      className="inline-flex h-11 items-center gap-1 px-2 text-sm text-muted"
                    >
                      <X className="size-4" />
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function WatchList({
  watches,
  onRemove,
}: {
  watches: { id: string; query: string; under: number }[];
  onRemove: (id: string) => void;
}) {
  if (!watches.length) return null;
  return (
    <section className="mt-6">
      <h2 className="text-sm font-medium uppercase tracking-widest text-muted">Watching</h2>
      <div className="mt-2 flex flex-col gap-2">
        {watches.map((watch) => (
          <div key={watch.id} className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3">
            <p className="min-w-0 flex-1 text-sm">
              {watch.query} at or under {money(watch.under)}
            </p>
            <button type="button" onClick={() => onRemove(watch.id)} className="h-11 text-sm text-muted">
              Remove
            </button>
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">Checked once a day. A ping only shows up when the price hits.</p>
    </section>
  );
}
