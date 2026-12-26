import { useEffect, useState } from "react";
import { ChevronDown, ListChecks, Newspaper, Search, Sparkles, type LucideIcon } from "lucide-react";
import { Toaster } from "sonner";
import { formatPostal, labelForPostal } from "@/data/places";
import type { LiveDeal } from "@/lib/live-types";
import { useSavr } from "@/lib/savr-store";
import { useAskShopper } from "@/lib/use-shopper";
import { useAutoPlace } from "@/lib/use-place";
import { useWatchChecks } from "@/lib/use-watches";
import { cn } from "@/lib/utils";
import { DealDrawer } from "@/components/deal-drawer";
import { FlyerPeek } from "@/components/flyer-peek";
import { FlyersView } from "@/components/flyers-view";
import { GrokView } from "@/components/grok-view";
import { ItemsView } from "@/components/items-view";
import { ListView } from "@/components/list-view";
import { PlaceSheet } from "@/components/place-sheet";

export type Tab = "flyers" | "items" | "list" | "grok";

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: "flyers", label: "Flyers", icon: Newspaper },
  { id: "items", label: "Search", icon: Search },
  { id: "list", label: "List", icon: ListChecks },
  { id: "grok", label: "Grok", icon: Sparkles },
];

export function App({ tab, onTab }: { tab: Tab; onTab: (tab: Tab) => void }) {
  const asker = useAskShopper();
  const area = useAutoPlace();
  useWatchChecks(area.postal);
  const count = useSavr((s) => s.items.length);
  const remember = useSavr((s) => s.remember);
  const [dealId, setDealId] = useState<string | null>(null);
  const [peek, setPeek] = useState<LiveDeal | null>(null);
  const [placeOpen, setPlaceOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    useSavr.getState().dropExpired();
    const id = window.setInterval(() => useSavr.getState().dropExpired(), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (tab !== "grok") window.scrollTo(0, 0);
  }, [tab]);

  useEffect(() => {
    if (dealId || placeOpen) {
      document.body.dataset.sheet = "1";
      document.body.style.overflow = "hidden";
    } else {
      delete document.body.dataset.sheet;
      if (!document.body.dataset.flyer && !document.body.dataset.store) document.body.style.overflow = "";
    }
    return () => {
      delete document.body.dataset.sheet;
      if (!document.body.dataset.flyer && !document.body.dataset.store) document.body.style.overflow = "";
    };
  }, [dealId, placeOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (dealId) setDealId(null);
      else setPlaceOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dealId, placeOpen]);

  function ask(message: string) {
    setDealId(null);
    onTab("grok");
    void asker.ask(message);
  }

  function openDeal(deal: LiveDeal) {
    remember(deal);
    setPeek(null);
    setDealId(deal.id);
  }

  function openFlyer(deal: LiveDeal) {
    remember(deal);
    if (!deal.flyerId || deal.online || !deal.spot) {
      setDealId(deal.id);
      return;
    }
    setDealId(null);
    setPeek(deal);
  }

  return (
    <div className="min-h-dvh">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-bg px-4 py-6 md:flex">
        <p className="font-brand text-4xl font-semibold leading-none tracking-tight">Stingi</p>
        <button
          type="button"
          onClick={() => setPlaceOpen(true)}
          aria-haspopup="dialog"
          className="mt-4 flex h-11 items-center justify-between gap-2 rounded-full border border-line bg-surface-2 px-3 text-left text-sm font-semibold"
        >
          <span className="truncate">{labelForPostal(area.postal)}</span>
          <ChevronDown className="size-4 shrink-0 text-accent" aria-hidden />
        </button>
        <p className="mt-2 px-3 text-sm text-muted">{formatPostal(area.postal)}</p>
        <nav className="mt-8 flex flex-col gap-1" aria-label="Primary">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onTab(item.id)}
                className={cn(
                  "flex h-12 items-center gap-3 rounded-xl px-3 text-left",
                  active ? "bg-surface-2 text-fg" : "text-muted",
                )}
              >
                <Icon className={cn("size-5", active && "text-accent")} />
                <span className="font-medium">{item.label}</span>
                {item.id === "list" && count > 0 ? (
                  <span className="ml-auto rounded-full bg-accent px-2 text-xs font-semibold text-accent-ink tabular-nums">
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
        <p className="mt-auto text-sm text-muted">Live weekly flyers</p>
      </aside>

      <main className={cn("md:pl-60", tab === "grok" ? "pb-40" : "pb-28 md:pb-12")}>
        <div className="mx-auto w-full max-w-6xl px-4 md:px-8">
          {tab === "flyers" ? (
            <FlyersView
              postal={area.postal}
              placeName={labelForPostal(area.postal)}
              locating={area.locating}
              onOpenPlace={() => setPlaceOpen(true)}
              onSearch={(next) => {
                setQuery(next);
                onTab("items");
              }}
              onOpenDeal={openDeal}
            />
          ) : null}
          {tab === "items" ? (
            <ItemsView
              postal={area.postal}
              query={query}
              setQuery={setQuery}
              onOpenDeal={openDeal}
              onAsk={ask}
            />
          ) : null}
          {tab === "list" ? <ListView onOpenDeal={openDeal} onAsk={ask} pending={asker.pending} /> : null}
          {tab === "grok" ? <GrokView asker={asker} onOpenDeal={openDeal} onOpenFlyer={openFlyer} /> : null}
        </div>
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-label="Primary"
      >
        <div className="grid h-16 grid-cols-4">
          {TABS.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onTab(item.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-xs",
                  active ? "text-fg" : "text-muted",
                )}
              >
                <span className="relative">
                  <Icon className={cn("size-5", active && "text-accent")} />
                  {item.id === "list" && count > 0 ? (
                    <span className="absolute -top-2 -right-3 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-ink tabular-nums">
                      {count > 9 ? "9+" : count}
                    </span>
                  ) : null}
                </span>
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {dealId ? (
        <DealDrawer
          dealId={dealId}
          postal={area.postal}
          onClose={() => setDealId(null)}
          onOpen={setDealId}
          onAsk={ask}
          onFlyer={openFlyer}
        />
      ) : null}
      {peek ? (
        <FlyerPeek
          deal={peek}
          postal={area.postal}
          onClose={() => setPeek(null)}
          onOpenDeal={openDeal}
        />
      ) : null}
      {placeOpen ? (
        <PlaceSheet
          placeId={area.place.id}
          postal={area.postal}
          onClose={() => setPlaceOpen(false)}
          onChoose={area.choose}
          onPostal={(postal) => {
            area.usePostal(postal);
            setPlaceOpen(false);
          }}
          onLocate={area.locate}
        />
      ) : null}
      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          style: {
            background: "var(--color-surface)",
            color: "var(--color-fg)",
            border: "1px solid var(--color-line)",
          },
        }}
      />
    </div>
  );
}
