import { useState, type ReactNode } from "react";
import { Check, Plus } from "lucide-react";
import { toast } from "sonner";
import type { LiveDeal } from "@/lib/live-types";
import { opensPhrase, windowOf } from "@/lib/live-types";
import { timeZoneForPostal } from "@/data/places";
import { useSavr } from "@/lib/savr-store";
import { priceLabel, unitRead } from "@/lib/unit";
import { cn, money } from "@/lib/utils";

export function Shot({
  name,
  image,
  large = false,
}: {
  name: string;
  image?: string;
  large?: boolean;
}) {
  const [bad, setBad] = useState(false);
  if (image && !bad) {
    return (
      <img
        src={image}
        alt=""
        loading="lazy"
        onError={() => setBad(true)}
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center overflow-hidden bg-paper px-1 text-center text-ink">
      <span
        className={cn(
          "font-display font-medium leading-tight",
          large ? "px-4 text-4xl text-balance" : "line-clamp-3 text-[10px] leading-none",
        )}
      >
        {name}
      </span>
    </div>
  );
}

export function AddButton({ deal }: { deal: LiveDeal }) {
  const on = useSavr((s) => s.items.some((item) => item.dealId === deal.id));
  const toggle = useSavr((s) => s.toggle);
  return (
    <button
      type="button"
      aria-label={on ? `Remove ${deal.name} from list` : `Add ${deal.name} to list`}
      aria-pressed={on}
      onClick={() => {
        toggle(deal);
        if (!on) toast("Added to list", { description: deal.name });
      }}
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-full",
        on ? "bg-accent text-accent-ink" : "bg-paper text-ink shadow-md",
      )}
    >
      {on ? <Check className="size-5" strokeWidth={2.4} /> : <Plus className="size-5" />}
    </button>
  );
}

export function Chip({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "h-11 shrink-0 rounded-full px-4 text-sm font-medium",
        active ? "bg-accent text-accent-ink" : "bg-surface-2 text-fg",
      )}
    >
      {children}
    </button>
  );
}

export function DealRow({
  deal,
  onOpen,
  onPrice,
  note,
  hideStore = false,
}: {
  deal: LiveDeal;
  onOpen: (deal: LiveDeal) => void;
  onPrice?: (deal: LiveDeal) => void;
  note?: string;
  hideStore?: boolean;
}) {
  const unit = unitRead(deal);
  const shown = priceLabel(deal.price, unit);
  const canFlyer = Boolean(onPrice && deal.spot && deal.flyerId && !deal.online);
  const postal = useSavr((s) => s.postal);
  const phase = windowOf(deal.validFrom, deal.validTo);
  const timing =
    phase === "preview"
      ? `Opens ${opensPhrase(deal.validFrom, Date.now(), timeZoneForPostal(postal))}`
      : phase === "expired"
        ? "Ended"
        : "";
  const detail = hideStore
    ? [timing, unit.label, deal.online ? "Online" : ""].filter(Boolean).join(" · ")
    : [deal.merchant, timing, deal.online ? "Online" : "", unit.label].filter(Boolean).join(" · ");
  return (
    <div className="py-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onOpen(deal)}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-paper">
            <Shot name={deal.name} image={deal.image} />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium">{deal.name}</span>
            {detail ? <span className="block truncate text-sm text-muted">{detail}</span> : null}
            <span className="mt-1 flex items-center gap-2 text-xs font-medium">
              {deal.percent ? <span className="text-accent">−{deal.percent}%</span> : null}
              {deal.story ? <span className="truncate text-muted">{deal.story}</span> : null}
            </span>
          </span>
        </button>
        <div className="shrink-0 text-right">
          {canFlyer && onPrice ? (
            <button
              type="button"
              onClick={() => onPrice(deal)}
              className="font-display text-xl leading-none tabular-nums underline decoration-accent/70 underline-offset-4"
            >
              {shown}
            </button>
          ) : (
            <div className="font-display text-xl leading-none tabular-nums">{shown}</div>
          )}
          {deal.regular && deal.price && deal.regular > deal.price ? (
            <div className="mt-1 text-xs text-muted line-through tabular-nums">
              {money(deal.regular)}
            </div>
          ) : null}
        </div>
        <AddButton deal={deal} />
      </div>
      {note ? <p className="pt-2 text-sm text-muted">{note}</p> : null}
    </div>
  );
}
