import { X } from "lucide-react";
import { formatPostal, timeZoneForPostal } from "@/data/places";
import type { LiveDeal } from "@/lib/live-types";
import { compareQuery, opensPhrase, whenRange, windowOf } from "@/lib/live-types";
import { useSavr } from "@/lib/savr-store";
import { useLiveSearch } from "@/lib/use-live";
import { cn, money } from "@/lib/utils";
import { priceLabel, unitRead } from "@/lib/unit";
import { AddButton, Shot } from "@/components/bits";

export function DealDrawer({
  dealId,
  postal,
  onClose,
  onOpen,
  onAsk,
  onFlyer,
}: {
  dealId: string;
  postal: string;
  onClose: () => void;
  onOpen: (id: string) => void;
  onAsk: (message: string) => void;
  onFlyer?: (deal: LiveDeal) => void;
}) {
  const deal = useSavr((s) => s.deals[dealId]);
  const items = useSavr((s) => s.items);
  const setQty = useSavr((s) => s.setQty);
  const remember = useSavr((s) => s.remember);
  const compare = useLiveSearch(postal, deal ? compareQuery(deal.name) : "");
  if (!deal) return null;
  const zone = timeZoneForPostal(postal);
  const opens = opensPhrase(deal.validFrom, Date.now(), zone);
  const line = items.find((item) => item.dealId === deal.id);
  const others = compare.deals.filter((row) => row.id !== deal.id).slice(0, 8);

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 bg-ink/70"
        aria-label="Close details"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="deal-title"
        className="absolute inset-x-0 top-12 bottom-0 overflow-y-auto rounded-t-3xl bg-surface md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between bg-surface/95 px-4 py-3 backdrop-blur">
          <p className="truncate text-sm text-muted">
            {deal.merchant}
            {deal.online ? " · Online" : ""}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-11 place-items-center rounded-full bg-surface-2"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="px-4 pb-10">
          <div className="mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-3xl bg-paper">
            <Shot name={deal.name} image={deal.image} large />
          </div>
          <p className="mt-5 text-xs font-medium uppercase tracking-widest text-accent">
            {windowOf(deal.validFrom, deal.validTo) === "preview"
              ? "Preview"
              : deal.online
                ? "Online price"
                : "Flyer price"}{" "}
            · {formatPostal(postal)}
          </p>
          <h2 id="deal-title" className="mt-1 font-display text-4xl leading-none">
            {deal.name}
          </h2>
          <p className="mt-2 text-sm text-muted">
            {[deal.pre, deal.post, whenRange(deal.validFrom, deal.validTo, zone)].filter(Boolean).join(" · ")}
          </p>
          <div className="mt-4 flex items-end gap-3">
            <p className="font-display text-5xl leading-none tabular-nums">
              {priceLabel(deal.price, unitRead(deal))}
            </p>
            <div className="pb-1">
              {deal.regular && deal.price && deal.regular > deal.price ? (
                <p className="text-sm text-muted line-through tabular-nums">{money(deal.regular)}</p>
              ) : null}
              {deal.percent ? <p className="text-sm font-medium text-accent">Save {deal.percent}%</p> : null}
            </div>
          </div>
          {windowOf(deal.validFrom, deal.validTo) === "preview" ? (
            <p className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm">
              Not on sale yet. Wait and buy{" "}
              {opens === "tomorrow" ? "tomorrow" : `on ${opens}`}.
            </p>
          ) : null}
          {deal.story ? <p className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm">{deal.story}</p> : null}
          {deal.spot && deal.flyerId && !deal.online && onFlyer ? (
            <button
              type="button"
              onClick={() => onFlyer(deal)}
              className="mt-4 h-12 w-full rounded-full bg-accent text-sm font-semibold text-accent-ink"
            >
              On the flyer
            </button>
          ) : null}
          {line ? (
            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm text-muted">Quantity</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={line.qty <= 1}
                  onClick={() => setQty(deal.id, line.qty - 1)}
                  className="grid size-11 place-items-center rounded-full bg-surface-2 text-lg disabled:opacity-40"
                >
                  −
                </button>
                <span className="w-8 text-center tabular-nums">{line.qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty(deal.id, line.qty + 1)}
                  className="grid size-11 place-items-center rounded-full bg-surface-2 text-lg"
                >
                  +
                </button>
              </div>
            </div>
          ) : null}
          <div className="mt-5 flex items-center gap-3">
            <AddButton deal={deal} />
            <p className="text-sm text-muted">{line ? "On your list" : "Add to your list"}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              onAsk(
                `Is ${deal.name} at ${deal.merchant}${deal.price != null ? ` for $${deal.price.toFixed(2)}` : ""} a good buy versus the other stores this week?`,
              )
            }
            className="mt-4 h-12 w-full rounded-full border border-line text-sm font-medium"
          >
            Ask Grok if this is worth it
          </button>
          <h3 className="mt-8 font-display text-2xl">Other prices</h3>
          {compare.status === "loading" ? (
            <p className="mt-2 text-sm text-muted">Checking other stores…</p>
          ) : null}
          {compare.status !== "loading" && others.length === 0 ? (
            <p className="mt-2 text-sm text-muted">No other matching price in this week's flyers.</p>
          ) : null}
          <div className="mt-2">
            {others.map((row) => (
              <div key={row.id} className="flex items-center gap-2 rounded-2xl px-2">
                <button
                  type="button"
                  onClick={() => {
                    remember(row);
                    onOpen(row.id);
                  }}
                  className={cn("h-14 min-w-0 flex-1 text-left")}
                >
                  <span className="block truncate">
                    {row.merchant}
                    {row.online ? " · Online" : ""}
                  </span>
                  <span className="block truncate text-xs text-muted">{row.name}</span>
                </button>
                <span className="font-display text-xl tabular-nums">
                  {row.price != null ? money(row.price) : "—"}
                </span>
                <AddButton deal={row} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
