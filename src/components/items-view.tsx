import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { formatPostal } from "@/data/places";
import type { LiveDeal } from "@/lib/live-types";
import { windowOf } from "@/lib/live-types";
import { useLiveSearch } from "@/lib/use-live";
import { Chip, DealRow } from "@/components/bits";

type SortKey = "price" | "save" | "name";

function useDebounced(value: string, ms: number) {
  const [next, setNext] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setNext(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);
  return next;
}

export function ItemsView({
  postal,
  query,
  setQuery,
  onOpenDeal,
  onAsk,
}: {
  postal: string;
  query: string;
  setQuery: (value: string) => void;
  onOpenDeal: (deal: LiveDeal) => void;
  onAsk: (message: string) => void;
}) {
  const debounced = useDebounced(query, 350);
  const live = useLiveSearch(postal, debounced);
  const [merchant, setMerchant] = useState("all");
  const [sort, setSort] = useState<SortKey>("price");
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = field.current;
    if (!input || query.trim().length < 2) return;
    input.focus();
    const end = input.value.length;
    input.setSelectionRange(end, end);
  }, []);

  const merchants = useMemo(() => {
    return [...new Set(live.deals.map((deal) => deal.merchant))].sort();
  }, [live.deals]);

  const rows = useMemo(() => {
    const matched = live.deals.filter((deal) => merchant === "all" || deal.merchant === merchant);
    return [...matched].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name) || (a.price ?? 1e9) - (b.price ?? 1e9);
      if (sort === "save") return (b.percent ?? 0) - (a.percent ?? 0) || (a.price ?? 1e9) - (b.price ?? 1e9);
      if (a.online !== b.online) return a.online ? 1 : -1;
      return (a.price ?? 1e9) - (b.price ?? 1e9);
    });
  }, [live.deals, merchant, sort]);

  return (
    <div className="pt-5 md:pt-8">
      <h1 className="font-display text-4xl leading-none">Search</h1>
      <p className="mt-2 text-sm text-muted">
        Live prices in every flyer near {formatPostal(postal)}.
      </p>
      <label className="relative mt-4 block">
        <span className="sr-only">Search flyers</span>
        <input
          id="flyer-search"
          ref={field}
          value={query}
          onChange={(event) => {
            setMerchant("all");
            setQuery(event.target.value);
          }}
          placeholder="Search milk, bread, chicken, tv, etc."
          className="h-12 w-full rounded-full bg-surface-2 px-4 pr-12 text-base outline-none focus:ring-2 focus:ring-accent"
        />
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setMerchant("all");
              setQuery("");
              field.current?.focus();
            }}
            className="absolute top-1 right-1 grid size-10 place-items-center rounded-full text-muted"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </label>
      {merchants.length > 1 ? (
        <div className="scroller -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
          <Chip active={merchant === "all"} onClick={() => setMerchant("all")}>
            All stores
          </Chip>
          {merchants.map((name) => (
            <Chip key={name} active={merchant === name} onClick={() => setMerchant(name)}>
              {name}
            </Chip>
          ))}
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        <Chip active={sort === "price"} onClick={() => setSort("price")}>
          Lowest price
        </Chip>
        <Chip active={sort === "save"} onClick={() => setSort("save")}>
          Biggest cut
        </Chip>
        <Chip active={sort === "name"} onClick={() => setSort("name")}>
          A–Z
        </Chip>
      </div>
      {query.trim().length < 2 ? (
        <p className="mt-8 text-sm text-muted">Try torque wrench, milk, or chicken breast.</p>
      ) : null}
      {live.status === "ready" && query.trim().length >= 2 && rows.some((deal) => windowOf(deal.validFrom, deal.validTo) === "preview") ? (
        <p className="mt-3 text-sm text-muted">Some of these open soon. They are not on sale yet.</p>
      ) : null}
      {live.status === "loading" ? <p className="mt-6 text-sm text-muted">Searching live flyers…</p> : null}
      {live.status === "error" ? (
        <div className="mt-6">
          <p className="text-sm text-muted">{live.error}</p>
          <button
            type="button"
            onClick={live.retry}
            className="mt-4 h-11 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink"
          >
            Try again
          </button>
        </div>
      ) : null}
      {live.status === "ready" && query.trim().length >= 2 ? (
        rows.length === 0 ? (
          <div className="py-12">
            <h2 className="font-display text-3xl">No matches</h2>
            <p className="mt-2 text-sm text-muted">
              Nothing on this week's flyers for “{query.trim()}”.
            </p>
            <button
              type="button"
              onClick={() => onAsk(`What should I buy instead of ${query.trim()} from this week's flyer deals?`)}
              className="mt-4 h-11 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink"
            >
              Ask Grok for a stand-in
            </button>
          </div>
        ) : (
          <>
            <p className="mt-4 text-sm text-muted">{rows.length} prices</p>
            <div className="divide-y divide-line">
              {rows.map((deal) => (
                <DealRow key={deal.id} deal={deal} onOpen={onOpenDeal} />
              ))}
            </div>
          </>
        )
      ) : null}
    </div>
  );
}
