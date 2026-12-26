import { useEffect, useRef, useState } from "react";
import { fetchFlyerDeals, fetchFlyers, searchDeals } from "@/lib/flyer.functions";
import { localDay, windowOf, type LiveDeal, type LiveFlyer } from "@/lib/live-types";
import { timeZoneForPostal } from "@/data/places";

const TTL = 10 * 60 * 1000;
const REFRESH_MS = 10 * 60 * 1000;
const flyersMem = new Map<string, { at: number; flyers: LiveFlyer[] }>();
const dealsMem = new Map<string, { at: number; deals: LiveDeal[] }>();

type Load<T> = {
  status: "idle" | "loading" | "ready" | "error";
  data: T;
  error: string;
  retry: () => void;
};

function useTick(everyMs?: number) {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!everyMs) return;
    const id = window.setInterval(() => setTick((n) => n + 1), everyMs);
    return () => window.clearInterval(id);
  }, [everyMs]);
  return { tick, retry: () => setTick((n) => n + 1) };
}

function useLocalDay(postal: string) {
  const timeZone = timeZoneForPostal(postal);
  const [day, setDay] = useState(() => localDay(Date.now(), timeZone));
  useEffect(() => {
    const id = window.setInterval(() => setDay(localDay(Date.now(), timeZone)), 60_000);
    return () => window.clearInterval(id);
  }, [timeZone]);
  return day;
}

function liveDeals(deals: LiveDeal[]) {
  return deals.filter((deal) => windowOf(deal.validFrom, deal.validTo) !== "expired");
}

export function useLiveFlyers(postal: string): Load<LiveFlyer[]> & { flyers: LiveFlyer[] } {
  const { tick, retry } = useTick(REFRESH_MS);
  const day = useLocalDay(postal);
  const requestKey = `${day}:${postal}`;
  const seenKey = useRef("");
  const [state, setState] = useState<Omit<Load<LiveFlyer[]>, "retry">>({
    status: "loading",
    data: [],
    error: "",
  });

  useEffect(() => {
    let cancel = false;
    const samePlace = seenKey.current === requestKey;
    seenKey.current = requestKey;
    const hit = flyersMem.get(requestKey);
    if (hit && Date.now() - hit.at < TTL && tick === 0) {
      setState({ status: "ready", data: hit.flyers, error: "" });
      return;
    }
    setState((prev) => ({
      status: samePlace && prev.data.length ? "ready" : "loading",
      data: samePlace ? prev.data : [],
      error: "",
    }));
    void fetchFlyers({ data: { postal } })
      .then((result) => {
        if (cancel) return;
        if (!result.ok) {
          setState((prev) =>
            prev.data.length
              ? { status: "ready", data: prev.data, error: "" }
              : { status: "error", data: [], error: result.error },
          );
          return;
        }
        flyersMem.set(requestKey, { at: Date.now(), flyers: result.flyers });
        setState({ status: "ready", data: result.flyers, error: "" });
      })
      .catch(() => {
        if (cancel) return;
        setState((prev) =>
          prev.data.length
            ? { status: "ready", data: prev.data, error: "" }
            : { status: "error", data: [], error: "Couldn't load this week's flyers." },
        );
      });
    return () => {
      cancel = true;
    };
  }, [postal, tick, day, requestKey]);

  const flyers = state.data.filter((flyer) => windowOf(flyer.validFrom, flyer.validTo) !== "expired");
  return { ...state, data: flyers, flyers, retry };
}

export function useLiveSearch(postal: string, query: string): Load<LiveDeal[]> & { deals: LiveDeal[] } {
  const { tick, retry } = useTick();
  const day = useLocalDay(postal);
  const q = query.trim();
  const [state, setState] = useState<Omit<Load<LiveDeal[]>, "retry">>({
    status: q.length < 2 ? "idle" : "loading",
    data: [],
    error: "",
  });

  useEffect(() => {
    if (q.length < 2) {
      setState({ status: "idle", data: [], error: "" });
      return;
    }
    let cancel = false;
    const key = `${day}:${postal}:${q.toLowerCase()}`;
    const hit = dealsMem.get(key);
    if (hit && Date.now() - hit.at < TTL && tick === 0) {
      setState({ status: "ready", data: hit.deals, error: "" });
      return;
    }
    setState({ status: "loading", data: [], error: "" });
    void searchDeals({ data: { postal, query: q } })
      .then((result) => {
        if (cancel) return;
        if (!result.ok) {
          setState({ status: "error", data: [], error: result.error });
          return;
        }
        dealsMem.set(key, { at: Date.now(), deals: result.deals });
        setState({ status: "ready", data: result.deals, error: "" });
      })
      .catch(() => {
        if (!cancel) setState({ status: "error", data: [], error: "Couldn't search the flyers." });
      });
    return () => {
      cancel = true;
    };
  }, [postal, q, tick, day]);

  const deals = liveDeals(state.data);
  return { ...state, data: deals, deals, retry };
}

export function useFlyerDeals(
  postal: string,
  flyer: { id: string; merchant: string; merchantId: string } | null,
): Load<LiveDeal[]> & { deals: LiveDeal[] } {
  const { tick, retry } = useTick();
  const day = useLocalDay(postal);
  const [state, setState] = useState<Omit<Load<LiveDeal[]>, "retry">>({
    status: flyer ? "loading" : "idle",
    data: [],
    error: "",
  });

  useEffect(() => {
    if (!flyer) return;
    let cancel = false;
    const key = `${day}:${postal}:${flyer.id}`;
    const hit = dealsMem.get(key);
    if (hit && Date.now() - hit.at < TTL && tick === 0) {
      setState({ status: "ready", data: hit.deals, error: "" });
      return;
    }
    setState({ status: "loading", data: [], error: "" });
    void fetchFlyerDeals({
      data: {
        postal,
        flyerId: flyer.id,
        merchant: flyer.merchant,
        merchantId: flyer.merchantId,
      },
    })
      .then((result) => {
        if (cancel) return;
        if (!result.ok) {
          setState({ status: "error", data: [], error: result.error });
          return;
        }
        dealsMem.set(key, { at: Date.now(), deals: result.deals });
        setState({ status: "ready", data: result.deals, error: "" });
      })
      .catch(() => {
        if (!cancel) setState({ status: "error", data: [], error: "Couldn't open that flyer." });
      });
    return () => {
      cancel = true;
    };
  }, [postal, flyer?.id, flyer?.merchant, flyer?.merchantId, tick, day]);

  const deals = liveDeals(state.data);
  return { ...state, data: deals, deals, retry };
}

export function useFlyerBundle(postal: string, flyers: LiveFlyer[]): Load<LiveDeal[]> & { deals: LiveDeal[] } {
  const { tick, retry } = useTick();
  const day = useLocalDay(postal);
  const key = flyers.map((flyer) => flyer.id).join(",");
  const listRef = useRef(flyers);
  listRef.current = flyers;
  const [state, setState] = useState<Omit<Load<LiveDeal[]>, "retry">>({
    status: flyers.length ? "loading" : "ready",
    data: [],
    error: "",
  });

  useEffect(() => {
    const list = listRef.current;
    if (!list.length) {
      setState({ status: "ready", data: [], error: "" });
      return;
    }
    let cancel = false;
    const cached = list.map((flyer) => dealsMem.get(`${day}:${postal}:${flyer.id}`));
    if (cached.every((hit) => hit && Date.now() - hit.at < TTL) && tick === 0) {
      setState({ status: "ready", data: cached.flatMap((hit) => hit?.deals ?? []), error: "" });
      return;
    }
    setState({ status: "loading", data: [], error: "" });
    void Promise.all(
      list.map((flyer) =>
        fetchFlyerDeals({
          data: {
            postal,
            flyerId: flyer.id,
            merchant: flyer.merchant,
            merchantId: flyer.merchantId,
          },
        }),
      ),
    )
      .then((results) => {
        if (cancel) return;
        const deals: LiveDeal[] = [];
        let error = "";
        results.forEach((result, index) => {
          if (!result.ok) {
            error = result.error;
            return;
          }
          const flyer = list[index];
          if (flyer) dealsMem.set(`${day}:${postal}:${flyer.id}`, { at: Date.now(), deals: result.deals });
          deals.push(...result.deals);
        });
        if (!deals.length && error) setState({ status: "error", data: [], error });
        else setState({ status: "ready", data: deals, error });
      })
      .catch(() => {
        if (!cancel) setState({ status: "error", data: [], error: "Couldn't open that store." });
      });
    return () => {
      cancel = true;
    };
  }, [postal, key, tick, day]);

  const deals = liveDeals(state.data);
  return { ...state, data: deals, deals, retry };
}
