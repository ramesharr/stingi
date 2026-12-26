import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Heart, X } from "lucide-react";
import {
  LANE_ORDER,
  opensPhrase,
  flyerFreshness,
  topOffers,
  whenRange,
  windowOf,
  type LiveDeal,
  type LiveFlyer,
} from "@/lib/live-types";
import { useFlyerBundle, useFlyerDeals, useLiveFlyers } from "@/lib/use-live";
import { merchantKey, useSavr } from "@/lib/savr-store";
import { formatPostal, timeZoneForPostal } from "@/data/places";
import { cn } from "@/lib/utils";
import { DealRow } from "@/components/bits";
import { FlyerStage } from "@/components/flyer-stage";
import { useStoreNote } from "@/lib/use-store-note";

type Phase = "current" | "preview";

type StoreGroup = {
  key: string;
  merchant: string;
  category: string;
  flyers: LiveFlyer[];
};

export function FlyersView({
  postal,
  placeName,
  locating,
  onOpenPlace,
  onSearch,
  onOpenDeal,
}: {
  postal: string;
  placeName: string;
  locating: boolean;
  onOpenPlace: () => void;
  onSearch: (query: string) => void;
  onOpenDeal: (deal: LiveDeal) => void;
}) {
  const live = useLiveFlyers(postal);
  const zone = timeZoneForPostal(postal);
  const favorites = useSavr((s) => s.favorites ?? []);
  const toggleFavorite = useSavr((s) => s.toggleFavorite);
  const [draft, setDraft] = useState("");
  const [storeQuery, setStoreQuery] = useState("");
  const [phase, setPhase] = useState<Phase>("current");
  const [openKey, setOpenKey] = useState<string | null>(null);
  const searchTimer = useRef(0);

  const phased = useMemo(
    () => live.flyers.filter((flyer) => windowOf(flyer.validFrom, flyer.validTo) === phase),
    [live.flyers, phase],
  );
  const stores = useMemo(() => groupStores(phased), [phased]);
  const visible = useMemo(() => {
    const needle = storeQuery.trim().toLowerCase();
    const matched = needle
      ? stores.filter(
          (store) =>
            store.merchant.toLowerCase().includes(needle) ||
            store.flyers.some((flyer) => flyer.name.toLowerCase().includes(needle)),
        )
      : stores;
    return [...matched].sort((a, b) => {
      const af = favorites.includes(a.key) ? 0 : 1;
      const bf = favorites.includes(b.key) ? 0 : 1;
      return af - bf || a.merchant.localeCompare(b.merchant);
    });
  }, [stores, storeQuery, favorites]);
  const favouriteStores = visible.filter((store) => favorites.includes(store.key));
  const otherStores = visible.filter((store) => !favorites.includes(store.key));
  const lanes = useMemo(() => groupLanes(otherStores), [otherStores]);
  const openStore = stores.find((store) => store.key === openKey) ?? null;
  const counts = useMemo(() => {
    const current = new Set<string>();
    const preview = new Set<string>();
    for (const flyer of live.flyers) {
      const key = merchantKey(flyer.merchant);
      const status = windowOf(flyer.validFrom, flyer.validTo);
      if (status === "current") current.add(key);
      if (status === "preview") preview.add(key);
    }
    return { current: current.size, preview: preview.size };
  }, [live.flyers]);

  return (
    <div className="pt-5 md:pt-8">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-widest text-accent">Live flyers</p>
          <h1 className="mt-1 leading-none">
            <span className="font-brand text-4xl font-semibold tracking-tight md:hidden">Stingi</span>
            <span className="hidden font-display text-4xl md:inline">Weekly flyers</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenPlace}
          aria-haspopup="dialog"
          className="inline-flex h-11 max-w-[52%] shrink-0 items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3.5 text-sm font-semibold"
        >
          <span className="truncate">{locating ? "Locating…" : placeName}</span>
          <ChevronDown className="size-4 shrink-0 text-accent" aria-hidden />
        </button>
      </div>
      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          const next = draft.trim();
          if (next.length < 2) return;
          window.clearTimeout(searchTimer.current);
          onSearch(next);
        }}
      >
        <label className="relative block">
          <span className="sr-only">Search every flyer</span>
          <input
            value={draft}
            onChange={(event) => {
              const next = event.target.value;
              setDraft(next);
              window.clearTimeout(searchTimer.current);
              if (next.trim().length < 2) return;
              searchTimer.current = window.setTimeout(() => onSearch(next), 350);
            }}
            placeholder="Search milk, bread, chicken, tv, etc."
            className="h-12 w-full rounded-full bg-surface-2 px-4 pr-12 text-base outline-none focus:ring-2 focus:ring-accent"
          />
          {draft ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                window.clearTimeout(searchTimer.current);
                setDraft("");
              }}
              className="absolute top-1 right-1 grid size-10 place-items-center rounded-full text-muted"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </label>
      </form>

      <div role="tablist" aria-label="Flyer timing" className="mt-5 grid grid-cols-2 gap-2">
        <PhaseTab
          active={phase === "current"}
          label="Current"
          count={counts.current}
          onClick={() => setPhase("current")}
        />
        <PhaseTab
          active={phase === "preview"}
          label="Preview"
          count={counts.preview}
          onClick={() => setPhase("preview")}
        />
      </div>
      <p className="mt-3 text-sm text-muted">
        {phase === "current"
          ? "On sale now. The list refreshes through the day and drops anything past its end date."
          : "Published already, but the sale has not started. Grok will tell you to wait."}
      </p>

      {live.status === "loading" ? (
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-2xl bg-surface-2" />
          ))}
        </div>
      ) : null}
      {live.status === "error" ? (
        <div className="mt-8">
          <h2 className="font-display text-3xl">Flyers didn't load</h2>
          <p className="mt-2 text-sm text-muted">{live.error}</p>
          <button
            type="button"
            onClick={live.retry}
            className="mt-4 h-11 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink"
          >
            Try again
          </button>
        </div>
      ) : null}
      {live.status === "ready" ? (
        <>
          <label className="relative mt-5 block">
            <span className="sr-only">Find a store</span>
            <input
              value={storeQuery}
              onChange={(event) => setStoreQuery(event.target.value)}
              placeholder="Find a store"
              className="h-12 w-full rounded-full bg-surface-2 px-4 pr-12 text-base outline-none focus:ring-2 focus:ring-accent"
            />
            {storeQuery ? (
              <button
                type="button"
                aria-label="Clear store search"
                onClick={() => setStoreQuery("")}
                className="absolute top-1 right-1 grid size-10 place-items-center rounded-full text-muted"
              >
                <X className="size-4" />
              </button>
            ) : null}
          </label>
          {visible.length === 0 ? (
            <div className="mt-8">
              <h2 className="font-display text-3xl">
                {storeQuery.trim() ? "No store matches" : phase === "preview" ? "Nothing opening soon" : "No current flyers"}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {storeQuery.trim()
                  ? `Nothing named “${storeQuery.trim()}” in ${phase === "preview" ? "preview" : "this week's"} flyers.`
                  : phase === "preview"
                    ? "Next week's circulars land here the day before they start. Expired flyers are already gone."
                    : "Every flyer for this postal code has ended. Check Preview, or try again in a bit."}
              </p>
            </div>
          ) : (
            <>
              {favouriteStores.length > 0 ? (
                <section className="mt-6">
                  <h2 className="text-sm font-medium uppercase tracking-widest text-muted">Favourites</h2>
                  <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                    {favouriteStores.map((store) => (
                      <StoreCard
                        key={store.key}
                        store={store}
                        phase={phase}
                        zone={zone}
                        favorite
                        onOpen={() => setOpenKey(store.key)}
                        onToggle={() => toggleFavorite(store.merchant)}
                      />
                    ))}
                  </div>
                </section>
              ) : null}
              {lanes.map((lane) => (
                <section key={lane.lane} className="mt-6">
                  <h2 className="text-sm font-medium uppercase tracking-widest text-muted">{lane.lane}</h2>
                  <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
                    {lane.stores.map((store) => (
                      <StoreCard
                        key={store.key}
                        store={store}
                        phase={phase}
                        zone={zone}
                        favorite={false}
                        onOpen={() => setOpenKey(store.key)}
                        onToggle={() => toggleFavorite(store.merchant)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </>
          )}
          <p className="mt-8 text-sm text-muted">
            Prices are published flyer prices for {formatPostal(postal)}, not a checkout.
          </p>
        </>
      ) : null}
      {openStore ? (
        <StorePage
          postal={postal}
          store={openStore}
          phase={phase}
          favorite={favorites.includes(openStore.key)}
          onToggleFavorite={() => toggleFavorite(openStore.merchant)}
          onClose={() => setOpenKey(null)}
          onOpenDeal={onOpenDeal}
        />
      ) : null}
    </div>
  );
}

function PhaseTab({
  active,
  label,
  count,
  onClick,
}: {
  active: boolean;
  label: string;
  count: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "flex h-12 items-center justify-center gap-2 rounded-full text-sm font-medium",
        active ? "bg-accent text-accent-ink" : "bg-surface-2 text-fg",
      )}
    >
      {label}
      <span className={cn("tabular-nums", active ? "text-accent-ink/70" : "text-muted")}>{count}</span>
    </button>
  );
}

function groupStores(flyers: LiveFlyer[]) {
  const map = new Map<string, StoreGroup>();
  for (const flyer of flyers) {
    const key = merchantKey(flyer.merchant);
    const hit = map.get(key);
    if (hit) hit.flyers.push(flyer);
    else map.set(key, { key, merchant: flyer.merchant.trim(), category: flyer.category || "Other", flyers: [flyer] });
  }
  return [...map.values()];
}

function groupLanes(stores: StoreGroup[]) {
  const lanes = new Map<string, StoreGroup[]>();
  for (const store of stores) {
    const lane = store.category || "Other";
    const list = lanes.get(lane);
    if (list) list.push(store);
    else lanes.set(lane, [store]);
  }
  return [...lanes.entries()]
    .sort((a, b) => {
      const ai = LANE_ORDER.indexOf(a[0]);
      const bi = LANE_ORDER.indexOf(b[0]);
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi) || a[0].localeCompare(b[0]);
    })
    .map(([lane, rows]) => ({ lane, stores: rows }));
}

function cardMeta(store: StoreGroup, phase: Phase, zone: string) {
  const flyer = [...store.flyers].sort((a, b) => Date.parse(a.validFrom) - Date.parse(b.validFrom))[0];
  if (!flyer) return "";
  if (phase === "preview") {
    const opens = `Opens ${opensPhrase(flyer.validFrom, Date.now(), zone)}`;
    return store.flyers.length > 1 ? `${opens} · ${store.flyers.length} flyers` : opens;
  }
  const range = whenRange(flyer.validFrom, flyer.validTo, zone);
  return store.flyers.length > 1 ? `${store.flyers.length} flyers · ${range}` : range || flyer.name;
}

function coverFlyer(store: StoreGroup) {
  return store.flyers.find((flyer) => flyer.path && flyer.width > 0 && flyer.height > 0) ?? store.flyers[0];
}

function coverPlan(flyer: LiveFlyer) {
  if (!flyer?.path || flyer.width < 64 || flyer.height < 64 || !flyer.resolutions.length) return null;
  const pageW = Math.min(flyer.width, flyer.height * 0.75);
  for (let level = flyer.resolutions.length - 1; level >= 0; level -= 1) {
    const tileWorld = 256 * flyer.resolutions[level];
    if (tileWorld < 32) continue;
    const cols = Math.ceil(pageW / tileWorld);
    const rows = Math.ceil(flyer.height / tileWorld) + 1;
    if (cols * rows <= 12) return { level, tileWorld, pageW };
  }
  return { level: 0, tileWorld: 256 * flyer.resolutions[0], pageW };
}

function FlyerCover({ flyer, merchant }: { flyer: LiveFlyer | undefined; merchant: string }) {
  const plan = flyer ? coverPlan(flyer) : null;
  if (!flyer || !plan) {
    return (
      <span className="flex h-full items-end p-3 font-brand text-3xl font-semibold leading-none">{merchant}</span>
    );
  }
  const tiles: { x: number; y: number; left: number; top: number }[] = [];
  const maxX = Math.ceil(plan.pageW / plan.tileWorld);
  const maxY = Math.ceil(flyer.height / plan.tileWorld) + 1;
  for (let y = 0; y <= maxY; y += 1) {
    const top = flyer.height - (y + 1) * plan.tileWorld;
    if (top + plan.tileWorld <= 0 || top >= flyer.height) continue;
    for (let x = 0; x <= maxX; x += 1) {
      const left = x * plan.tileWorld;
      if (left >= plan.pageW) continue;
      tiles.push({ x, y, left, top });
    }
  }
  return (
    <>
      {tiles.map((tile) => (
        <img
          key={`${plan.level}:${tile.x}:${tile.y}`}
          src={`https://f.wishabi.net/${flyer.path}${plan.level}_${tile.x}_${tile.y}.jpg`}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="pointer-events-none absolute max-w-none select-none"
          onError={(event) => {
            event.currentTarget.style.visibility = "hidden";
          }}
          style={{
            left: `${(tile.left / plan.pageW) * 100}%`,
            top: `${(tile.top / flyer.height) * 100}%`,
            width: `${(plan.tileWorld / plan.pageW) * 100}%`,
            height: `${(plan.tileWorld / flyer.height) * 100}%`,
          }}
        />
      ))}
    </>
  );
}

function StoreCard({
  store,
  phase,
  zone,
  favorite,
  onOpen,
  onToggle,
}: {
  store: StoreGroup;
  phase: Phase;
  zone: string;
  favorite: boolean;
  onOpen: () => void;
  onToggle: () => void;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-paper text-ink">
      <button type="button" onClick={onOpen} className="block w-full text-left">
        <span className="relative block aspect-[3/4] overflow-hidden bg-paper">
          <FlyerCover flyer={coverFlyer(store)} merchant={store.merchant} />
        </span>
        <span className="block p-3 pr-4">
          <span className="block truncate font-brand text-xl font-semibold leading-none">{store.merchant}</span>
          <span className="mt-1 block truncate text-sm text-ink/60">{cardMeta(store, phase, zone)}</span>
        </span>
      </button>
      <button
        type="button"
        aria-pressed={favorite}
        aria-label={favorite ? `Unfavourite ${store.merchant}` : `Favourite ${store.merchant}`}
        onClick={onToggle}
        className="absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-bg/85 text-fg"
      >
        <Heart className={cn("size-5", favorite && "fill-accent text-accent")} />
      </button>
    </div>
  );
}

function StorePage({
  postal,
  store,
  phase,
  favorite,
  onToggleFavorite,
  onClose,
  onOpenDeal,
}: {
  postal: string;
  store: StoreGroup;
  phase: Phase;
  favorite: boolean;
  onToggleFavorite: () => void;
  onClose: () => void;
  onOpenDeal: (deal: LiveDeal) => void;
}) {
  const live = useFlyerBundle(postal, store.flyers);
  const zone = timeZoneForPostal(postal);
  const best = useMemo(() => topOffers(live.deals, 10), [live.deals]);
  const [flyer, setFlyer] = useState<LiveFlyer | null>(null);
  const [shownId, setShownId] = useState(store.flyers[0]?.id ?? "");
  const shown = store.flyers.find((item) => item.id === shownId) ?? store.flyers[0];
  const note = useStoreNote(postal, store.merchant, best, phase === "preview", live.status === "ready" && best.length > 0);
  const starts = [...store.flyers].sort((a, b) => Date.parse(a.validFrom) - Date.parse(b.validFrom))[0];
  const fresh = shown ? flyerFreshness(shown.validFrom, shown.validTo, Date.now(), zone) : null;
  const onSale = shown ? windowOf(shown.validFrom, shown.validTo) === "current" : false;
  const period =
    shown && onSale
      ? `${whenRange(shown.validFrom, shown.validTo, zone)}${
          fresh?.tone === "new" ? " · New" : fresh?.tone === "ending" ? ` · ${fresh.left === 0 ? "Ends today" : fresh.left === 1 ? "Ends tomorrow" : "Ends in 2 days"}` : ""
        }`
      : shown && windowOf(shown.validFrom, shown.validTo) === "preview"
        ? `Opens ${opensPhrase(shown.validFrom, Date.now(), zone)}`
        : "";

  useEffect(() => {
    document.body.dataset.store = "1";
    document.body.style.overflow = "hidden";
    return () => {
      delete document.body.dataset.store;
      if (!document.body.dataset.sheet && !document.body.dataset.flyer) document.body.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.body.dataset.sheet) return;
      if (flyer) setFlyer(null);
      else onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [flyer, onClose]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-bg md:left-60">
      <div className="sticky top-0 z-10 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onClose} className="h-11 rounded-full bg-surface-2 px-4 text-sm font-medium">
            Back
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-brand text-2xl font-semibold leading-none">{store.merchant}</h2>
            <p
              className={cn(
                "truncate text-sm",
                onSale && fresh?.tone === "new" && "font-medium text-emerald-400",
                onSale && fresh?.tone === "ending" && "font-medium text-red-400",
                (!onSale || fresh?.tone === "steady") && "text-muted",
              )}
            >
              {period || (phase === "preview" && starts ? `Opens ${opensPhrase(starts.validFrom, Date.now(), zone)}` : "On sale now")}
              {" · "}
              {formatPostal(postal)}
            </p>
          </div>
          <button
            type="button"
            aria-pressed={favorite}
            aria-label={favorite ? `Unfavourite ${store.merchant}` : `Favourite ${store.merchant}`}
            onClick={onToggleFavorite}
            className="grid size-11 place-items-center rounded-full bg-surface-2"
          >
            <Heart className={cn("size-5", favorite && "fill-accent text-accent")} />
          </button>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 pb-28">
        {phase === "preview" && starts ? (
          <p className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm">
            Not on sale yet. Wait and buy{" "}
            {opensPhrase(starts.validFrom, Date.now(), zone) === "tomorrow"
              ? "tomorrow"
              : `on ${opensPhrase(starts.validFrom, Date.now(), zone)}`}.
          </p>
        ) : null}
        <h3 className="mt-6 font-display text-2xl">Flyer</h3>
        {store.flyers.length > 1 ? (
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {store.flyers.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setShownId(item.id)}
                className={cn(
                  "h-11 shrink-0 rounded-full px-4 text-sm font-medium",
                  item.id === shown?.id ? "bg-accent font-semibold text-accent-ink" : "bg-surface-2",
                )}
              >
                {item.name || "Weekly flyer"}
              </button>
            ))}
          </div>
        ) : null}
        {shown ? (
          <div className="mt-3">
            <FlyerStage flyer={shown} />
            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setFlyer(shown)}
                className="h-12 min-w-44 rounded-full bg-accent px-8 text-base font-semibold text-accent-ink"
              >
                All prices
              </button>
            </div>
          </div>
        ) : null}

        <h3 className="mt-8 font-display text-2xl">Top deals</h3>
        <p className="mt-2 text-sm text-muted">
          Ranked from the printed price and a real cut. Items with no price or no offer stay off this list.
        </p>
        {live.status === "loading" ? <p className="py-6 text-sm text-muted">Checking this store's prices…</p> : null}
        {live.status === "error" ? (
          <div className="py-6">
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
        {live.status === "ready" && best.length === 0 ? (
          <p className="py-6 text-sm text-muted">
            This flyer doesn't publish a clear discount on priced items. Open the full flyer to browse every price.
          </p>
        ) : null}
        {live.status === "ready" && best.length > 0 ? (
          <div className="divide-y divide-line">
            {best.map((deal) => (
              <DealRow key={deal.id} deal={deal} onOpen={onOpenDeal} hideStore />
            ))}
          </div>
        ) : null}
        {note.status === "loading" || note.text ? (
          <div className="mt-6 rounded-2xl bg-surface px-4 py-4">
            <p className="text-xs font-medium uppercase tracking-widest text-accent">Grok</p>
            {note.text ? (
              <p className="mt-2 text-sm leading-relaxed">{note.text}</p>
            ) : (
              <p className="mt-2 text-sm text-muted">Reading what is worth buying here this week…</p>
            )}
          </div>
        ) : null}
      </div>
      {flyer ? (
        <FlyerOverlay postal={postal} flyer={flyer} onClose={() => setFlyer(null)} onOpenDeal={onOpenDeal} />
      ) : null}
    </div>
  );
}

function FlyerOverlay({
  postal,
  flyer,
  onClose,
  onOpenDeal,
}: {
  postal: string;
  flyer: LiveFlyer;
  onClose: () => void;
  onOpenDeal: (deal: LiveDeal) => void;
}) {
  const live = useFlyerDeals(postal, flyer);
  const [q, setQ] = useState("");
  const zone = timeZoneForPostal(postal);
  const preview = windowOf(flyer.validFrom, flyer.validTo) === "preview";
  useEffect(() => {
    document.body.dataset.flyer = "1";
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.body.dataset.sheet) return;
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      delete document.body.dataset.flyer;
      if (!document.body.dataset.sheet && !document.body.dataset.store) document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const matched = needle ? live.deals.filter((deal) => deal.name.toLowerCase().includes(needle)) : live.deals;
    return [...matched].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9) || a.name.localeCompare(b.name));
  }, [live.deals, q]);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-bg md:left-60">
      <div className="sticky top-0 z-10 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onClose} className="h-11 rounded-full bg-surface-2 px-4 text-sm font-medium">
            Back
          </button>
          <div className="min-w-0">
            <h2 className="truncate font-brand text-2xl font-semibold leading-none">{flyer.merchant}</h2>
            <p className="truncate text-sm text-muted">
              {preview ? `Opens ${opensPhrase(flyer.validFrom, Date.now(), zone)} · ` : ""}
              {whenRange(flyer.validFrom, flyer.validTo, zone)} · {formatPostal(postal)}
            </p>
          </div>
        </div>
        <div className="relative mt-3">
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Find something in this flyer"
            aria-label="Find something in this flyer"
            className="h-11 w-full rounded-full bg-surface-2 px-4 pr-12 text-base outline-none focus:ring-2 focus:ring-accent"
          />
          {q ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQ("")}
              className="absolute top-0.5 right-1 grid size-10 place-items-center rounded-full text-muted"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 pb-28">
        {preview ? (
          <p className="mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm">
            Preview only. Wait and buy{" "}
            {opensPhrase(flyer.validFrom, Date.now(), zone) === "tomorrow"
              ? "tomorrow"
              : `on ${opensPhrase(flyer.validFrom, Date.now(), zone)}`}.
          </p>
        ) : null}
        {live.status === "loading" ? <p className="py-8 text-sm text-muted">Opening the flyer…</p> : null}
        {live.status === "error" ? (
          <div className="py-8">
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
        {live.status === "ready" ? (
          <>
            <p className="pt-4 text-sm text-muted">{rows.length} prices</p>
            <div className="divide-y divide-line">
              {rows.map((deal) => (
                <DealRow key={deal.id} deal={deal} onOpen={onOpenDeal} hideStore />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
