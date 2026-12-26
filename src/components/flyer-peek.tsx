import { useEffect } from "react";
import type { LiveDeal } from "@/lib/live-types";
import { useLiveFlyers } from "@/lib/use-live";
import { priceLabel, unitRead } from "@/lib/unit";
import { FlyerStage } from "@/components/flyer-stage";

export function FlyerPeek({
  deal,
  postal,
  onClose,
  onOpenDeal,
}: {
  deal: LiveDeal;
  postal: string;
  onClose: () => void;
  onOpenDeal: (deal: LiveDeal) => void;
}) {
  const live = useLiveFlyers(postal);
  const flyer = live.flyers.find((item) => item.id === deal.flyerId) ?? null;

  useEffect(() => {
    document.body.dataset.flyer = "1";
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      delete document.body.dataset.flyer;
      if (!document.body.dataset.sheet && !document.body.dataset.store) document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] overflow-y-auto bg-bg md:left-60">
      <div className="sticky top-0 z-10 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-3">
          <button type="button" onClick={onClose} className="h-11 rounded-full bg-surface-2 px-4 text-sm font-medium">
            Back
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate font-brand text-2xl font-semibold leading-none">{deal.merchant}</h2>
            <p className="truncate text-sm text-muted">{deal.name}</p>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-3xl px-4 py-4">
        {flyer ? (
          <FlyerStage flyer={flyer} focus={deal.spot} />
        ) : (
          <p className="py-10 text-sm text-muted">
            {live.status === "loading" ? "Opening the flyer…" : "That flyer isn't in this week's set."}
          </p>
        )}
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="font-display text-3xl tabular-nums">{priceLabel(deal.price, unitRead(deal))}</p>
          <button
            type="button"
            onClick={() => onOpenDeal(deal)}
            className="h-12 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink"
          >
            Price details
          </button>
        </div>
      </div>
    </div>
  );
}
