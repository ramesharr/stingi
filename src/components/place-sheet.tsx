import { useState } from "react";
import { X } from "lucide-react";
import { PLACES, formatPostal, normalizePostal, placeFromPostal } from "@/data/places";
import { cn } from "@/lib/utils";

export function PlaceSheet({
  placeId,
  postal: currentPostal,
  onClose,
  onChoose,
  onPostal,
  onLocate,
}: {
  placeId: string;
  postal: string;
  onClose: () => void;
  onChoose: (id: string) => void;
  onPostal: (postal: string) => void;
  onLocate: () => void;
}) {
  const [postal, setPostal] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="fixed inset-0 z-50">
      <button type="button" className="absolute inset-0 bg-ink/70" aria-label="Close" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="place-title"
        className="absolute inset-x-0 bottom-0 max-h-dvh overflow-y-auto rounded-t-3xl bg-surface px-4 pt-4 pb-8 md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2"
      >
        <div className="flex items-center justify-between">
          <h2 id="place-title" className="font-display text-3xl font-semibold">
            Your area
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="grid size-11 place-items-center rounded-full bg-surface-2"
          >
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-2 text-sm text-muted">
          Any Canadian postal code. Flyers follow the ads published there.
        </p>
        <button
          type="button"
          onClick={() => {
            onLocate();
            onClose();
          }}
          className="mt-4 h-12 w-full rounded-full bg-accent text-sm font-semibold text-accent-ink"
        >
          Use my location
        </button>
        <form
          className="mt-4 flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const next = normalizePostal(postal);
            if (!next) {
              setError("Use a full Canadian postal code, like V6B 2W9.");
              return;
            }
            onPostal(next);
          }}
        >
          <input
            value={postal}
            onChange={(event) => {
              setPostal(event.target.value);
              setError("");
            }}
            placeholder="Postal code"
            aria-label="Postal code"
            autoCapitalize="characters"
            className="h-12 min-w-0 flex-1 rounded-full bg-surface-2 px-4 text-base outline-none focus:ring-2 focus:ring-accent"
          />
          <button type="submit" className="h-12 rounded-full bg-surface-2 px-4 text-sm font-semibold">
            Set
          </button>
        </form>
        {error ? <p className="mt-2 text-sm text-muted">{error}</p> : null}
        <div className="mt-4 flex flex-col gap-2">
          {PLACES.map((place) => {
            const matched = placeFromPostal(currentPostal)?.id;
            const active = matched ? place.id === matched : place.id === placeId;
            return (
              <button
                key={place.id}
                type="button"
                onClick={() => {
                  onChoose(place.id);
                  onClose();
                }}
                className={cn(
                  "flex h-12 items-center justify-between rounded-2xl px-4 text-left",
                  active ? "bg-accent text-accent-ink" : "bg-surface-2",
                )}
              >
                <span className="font-medium">{place.name}</span>
                <span className="text-sm tabular-nums">{formatPostal(place.postal)}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
