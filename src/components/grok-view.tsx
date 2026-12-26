import { useEffect, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import type { LiveDeal } from "@/lib/live-types";
import { PROMPTS, SPLIT_PROMPT } from "@/lib/prompts";
import { useSavr, type GrokPick } from "@/lib/savr-store";
import type { useAskShopper } from "@/lib/use-shopper";
import { compareKey, perPound, priceLabel, unitRead } from "@/lib/unit";
import { DealRow } from "@/components/bits";

type Asker = ReturnType<typeof useAskShopper>;

export function GrokView({
  asker,
  onOpenDeal,
  onOpenFlyer,
}: {
  asker: Asker;
  onOpenDeal: (deal: LiveDeal) => void;
  onOpenFlyer: (deal: LiveDeal) => void;
}) {
  const messages = useSavr((s) => s.messages);
  const clearMessages = useSavr((s) => s.clearMessages);
  const count = useSavr((s) => s.items.length);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, asker.pending]);

  return (
    <div className="pt-5 md:pt-8">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-accent">Grok</p>
          <h1 className="mt-1 font-display text-4xl leading-none">Shopper</h1>
        </div>
        {messages.length > 0 ? (
          <button type="button" onClick={clearMessages} className="h-11 text-sm text-muted">
            Clear
          </button>
        ) : null}
      </div>
      <p className="mt-3 max-w-xl text-sm text-muted">
        Ask what to cook or which store is actually cheapest. Grok only quotes live flyer prices.
        If a deal is still a preview, it will tell you to wait and buy when it starts.
      </p>

      {messages.length === 0 ? (
        <div className="mt-5 flex flex-col gap-2">
          {PROMPTS.map((prompt) => (
            <button
              key={prompt.label}
              type="button"
              disabled={asker.pending}
              onClick={() => void asker.ask(prompt.text)}
              className="min-h-11 rounded-2xl bg-surface px-4 py-3 text-left text-sm disabled:opacity-50"
            >
              {prompt.label}
            </button>
          ))}
          {count > 0 ? (
            <button
              type="button"
              disabled={asker.pending}
              onClick={() => void asker.ask(SPLIT_PROMPT)}
              className="min-h-11 rounded-2xl bg-surface px-4 py-3 text-left text-sm disabled:opacity-50"
            >
              Split my list
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-5">
        {messages.map((message) =>
          message.role === "user" ? (
            <p key={message.id} className="ml-auto max-w-xs rounded-2xl bg-surface-2 px-4 py-3 text-sm">
              {message.text}
            </p>
          ) : (
            <div key={message.id}>
              <p className="text-xs font-medium uppercase tracking-widest text-accent">Grok</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{message.text}</p>
              {message.table && message.picks.length > 1 ? (
                <PriceTable picks={message.picks} onOpen={onOpenFlyer} />
              ) : null}
              {message.picks.length > 0 ? (
                <div className="mt-2 divide-y divide-line">
                  {message.picks.map((pick) => (
                    <DealRow
                      key={pick.id}
                      deal={pick.deal}
                      onOpen={onOpenDeal}
                      onPrice={onOpenFlyer}
                      note={pick.note || undefined}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          ),
        )}
        {asker.pending ? <p className="text-sm text-muted">Checking this week's live flyers…</p> : null}
        <div ref={endRef} />
      </div>

      <form
        className="composer fixed inset-x-0 z-30 border-t border-line bg-bg px-4 py-3 md:left-60"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft;
          setDraft("");
          void asker.ask(text);
        }}
      >
        <div className="mx-auto flex max-w-3xl items-center gap-2">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Ask about this week’s flyers</span>
            <input
              id="grok-ask"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Ask about this week’s prices"
              maxLength={400}
              className="h-12 w-full rounded-full bg-surface-2 px-4 text-base outline-none focus:ring-2 focus:ring-accent"
            />
          </label>
          <button
            type="submit"
            aria-label="Ask Grok"
            disabled={asker.pending || draft.trim().length < 2}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-accent text-accent-ink disabled:opacity-40"
          >
            <Sparkles className="size-5" />
          </button>
        </div>
      </form>
    </div>
  );
}

function PriceTable({ picks, onOpen }: { picks: GrokPick[]; onOpen: (deal: LiveDeal) => void }) {
  const rows = [...picks].sort((a, b) => compareKey(a.deal) - compareKey(b.deal));
  const weighed = rows.some((pick) => {
    const unit = unitRead(pick.deal);
    return pick.deal.price != null && perPound(pick.deal.price, unit.basis) != null && unit.basis !== "lb";
  });
  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-line">
      <p className="bg-surface-2 px-3 py-2 text-xs font-medium uppercase tracking-widest text-muted">
        Cheapest first
      </p>
      {weighed ? (
        <p className="border-t border-line px-3 py-2 text-xs text-muted">Weight prices are lined up per pound.</p>
      ) : null}
      {rows.map((pick, index) => {
        const unit = unitRead(pick.deal);
        const per =
          pick.deal.price == null || unit.basis === "lb" ? null : perPound(pick.deal.price, unit.basis);
        return (
          <button
            key={pick.id}
            type="button"
            onClick={() => onOpen(pick.deal)}
            className="flex min-h-11 w-full items-center gap-3 border-t border-line px-3 py-3 text-left"
          >
            <span className="w-5 text-sm text-muted tabular-nums">{index + 1}</span>
            <span className="min-w-0 flex-1 truncate text-sm">{pick.deal.merchant}</span>
            <span className="shrink-0 text-right">
              <span className="block font-display text-lg leading-none tabular-nums">
                {priceLabel(pick.deal.price, unit)}
              </span>
              {per != null ? (
                <span className="mt-1 block text-xs text-muted tabular-nums">${per.toFixed(2)}/lb</span>
              ) : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
