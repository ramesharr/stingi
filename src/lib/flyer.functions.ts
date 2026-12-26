import { createServerFn } from "@tanstack/react-start";
import { inServiceArea, normalizePostal, timeZoneForPostal } from "@/data/places";
import { localDay, windowOf, type LiveDeal, type LiveFlyer, type Spot } from "@/lib/live-types";

function dayStamp(postal: string) {
  return localDay(Date.now(), timeZoneForPostal(postal));
}

const BASE = "https://backflipp.wishabi.com/flipp";
const UA = "Mozilla/5.0 (compatible; Stingi/1.0)";

type CacheEntry = { at: number; data: unknown };
const cache = new Map<string, CacheEntry>();
const TTL = 10 * 60 * 1000;

async function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL) return hit.data as T;
  const data = await load();
  cache.set(key, { at: Date.now(), data });
  if (cache.size > 80) {
    const first = cache.keys().next().value;
    if (first) cache.delete(first);
  }
  return data;
}

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": UA },
    signal: AbortSignal.timeout(14000),
  });
  if (!res.ok) throw new Error(`flyer ${res.status}`);
  return res.json();
}

function rec(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function str(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function num(value: unknown): number | null {
  const n =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number.parseFloat(value.replace(/,/g, ""))
        : NaN;
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.round(n * 100) / 100;
}

function safeImage(value: unknown) {
  const raw = str(value).replace(/^http:\/\//i, "https://");
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return "";
    const host = url.hostname;
    const ok =
      host === "wishabi.net" ||
      host.endsWith(".wishabi.net") ||
      host === "flipp.com" ||
      host.endsWith(".flipp.com");
    return ok ? url.toString() : "";
  } catch {
    return "";
  }
}

function bestImage(...values: unknown[]) {
  const urls = values.map(safeImage).filter(Boolean);
  return (
    urls.find((url) => url.includes("wishabi.net") && !url.includes("flipp-image-retrieval")) ||
    urls[0] ||
    ""
  );
}

function merchantName(value: unknown) {
  if (typeof value === "string") return value.trim();
  const row = rec(value);
  return row ? str(row.name) : "";
}

function percentOf(price: number | null, regular: number | null, given: unknown) {
  if (price && regular && regular > price) {
    return Math.max(1, Math.round((1 - price / regular) * 100));
  }
  const n = typeof given === "number" ? given : Number(given);
  if (Number.isFinite(n) && n >= 1 && n < 100) return Math.round(n);
  return null;
}

function flyerPath(value: unknown) {
  const raw = str(value);
  return /^flyers\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/$/i.test(raw)
    ? raw.toLowerCase()
    : "";
}

function coord(value: unknown) {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  if (!Number.isFinite(n) || Math.abs(n) > 200000) return null;
  return Math.round(n * 100) / 100;
}

function spotOf(raw: Record<string, unknown>): Spot | null {
  const left = coord(raw.left);
  const right = coord(raw.right);
  const top = coord(raw.top);
  const bottom = coord(raw.bottom);
  if (left == null || right == null || top == null || bottom == null) return null;
  const x = Math.min(left, right);
  const w = Math.abs(right - left);
  const y = -Math.max(top, bottom);
  const h = Math.abs(top - bottom);
  if (w < 8 || h < 8 || w > 20000 || h > 20000 || y < -200 || y > 20000) return null;
  return { x, y, w, h };
}

function flyerDim(value: unknown) {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 64 || n > 400000) return 0;
  return Math.round(n);
}

function flyerLevels(value: unknown) {
  if (!Array.isArray(value)) return [];
  const out: number[] = [];
  for (const item of value) {
    const n = typeof item === "number" ? item : Number(item);
    if (!Number.isFinite(n) || n <= 0 || n > 128) continue;
    out.push(Math.round(n * 1000) / 1000);
    if (out.length === 14) break;
  }
  return out;
}

function fromOrganic(image: string, folder: string) {
  if (!image.includes("/web_organic/")) return "";
  return safeImage(image.replace("/web_organic/", `/${folder}/`));
}

function mapFlyer(raw: Record<string, unknown>): LiveFlyer | null {
  const id = String(raw.id ?? "");
  const merchant = str(raw.merchant);
  if (!/^\d+$/.test(id) || !merchant) return null;
  const cats = Array.isArray(raw.categories)
    ? raw.categories.filter((item): item is string => typeof item === "string")
    : [];
  const image = safeImage(raw.thumbnail_url);
  return {
    id,
    merchant,
    merchantId: String(raw.merchant_id ?? ""),
    name: str(raw.name) || "Weekly flyer",
    logo: safeImage(raw.merchant_logo),
    image,
    spread: fromOrganic(image, "web_premium") || safeImage(raw.premium_thumbnail_url) || image,
    path: flyerPath(raw.path),
    width: flyerDim(raw.width),
    height: flyerDim(raw.height),
    resolutions: flyerLevels(raw.resolutions),
    category: cats.find((item) => item !== "All Flyers") || "Other",
    validFrom: str(raw.valid_from),
    validTo: str(raw.valid_to),
  };
}

function mapSearchItem(raw: Record<string, unknown>, online: boolean): LiveDeal | null {
  const id = String(raw.flyer_item_id ?? raw.id ?? "");
  const name = str(raw.name);
  if (!/^\d+$/.test(id) || !name) return null;
  const price = num(raw.current_price);
  const regular = num(raw.original_price);
  const validFrom = str(raw.valid_from);
  const validTo = str(raw.valid_to);
  if (windowOf(validFrom, validTo) === "expired") return null;
  return {
    id: online ? `online-${id}` : id,
    name,
    price,
    regular,
    percent: percentOf(price, regular, null),
    merchant: str(raw.merchant_name) || merchantName(raw.merchant) || "Store",
    merchantId: String(raw.merchant_id ?? ""),
    flyerId: String(raw.flyer_id ?? ""),
    image: bestImage(raw.clipping_image_url, raw.clean_image_url, raw.image_url, raw.cutout_image_url),
    validFrom,
    validTo,
    pre: str(raw.pre_price_text),
    post: str(raw.post_price_text),
    story: str(raw.sale_story),
    online,
    spot: spotOf(raw),
  };
}

function mapFlyerItem(
  raw: Record<string, unknown>,
  merchant: string,
  merchantId: string,
): LiveDeal | null {
  const id = String(raw.id ?? "");
  const name = str(raw.name);
  if (!/^\d+$/.test(id) || !name) return null;
  const price = num(raw.price);
  const validFrom = str(raw.valid_from);
  const validTo = str(raw.valid_to);
  if (windowOf(validFrom, validTo) === "expired") return null;
  return {
    id,
    name,
    price,
    regular: null,
    percent: percentOf(price, null, raw.discount),
    merchant,
    merchantId,
    flyerId: String(raw.flyer_id ?? ""),
    image: bestImage(raw.cutout_image_url),
    validFrom,
    validTo,
    pre: "",
    post: "",
    story: "",
    online: false,
    spot: spotOf(raw),
  };
}

async function loadFlyers(postal: string): Promise<LiveFlyer[]> {
  const url = `${BASE}/flyers?locale=en-ca&postal_code=${encodeURIComponent(postal)}`;
  const body = rec(await getJson(url));
  const rows = Array.isArray(body?.flyers) ? body.flyers : [];
  const flyers = rows.flatMap((row) => {
    const item = rec(row);
    return item ? [item] : [];
  });
  const english = flyers.filter((item) => !str(item.locale).toLowerCase().startsWith("fr"));
  const kept = english.length ? english : flyers;
  const seen = new Set<string>();
  const out: LiveFlyer[] = [];
  for (const item of kept) {
    const flyer = mapFlyer(item);
    if (!flyer) continue;
    const key = `${flyer.merchant}|${flyer.validFrom}|${flyer.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(flyer);
  }
  return out
    .filter((flyer) => windowOf(flyer.validFrom, flyer.validTo) !== "expired")
    .sort((a, b) => a.merchant.localeCompare(b.merchant));
}

export async function liveFlyers(postal: string): Promise<LiveFlyer[]> {
  return cached(`flyers:${dayStamp(postal)}:${postal}`, () => loadFlyers(postal));
}

export async function liveFlyerItems(
  postal: string,
  flyerId: string,
  merchant: string,
  merchantId: string,
): Promise<LiveDeal[]> {
  return cached(`flyer:${dayStamp(postal)}:${postal}:${flyerId}`, async () => {
    const url = `${BASE}/flyers/${flyerId}?locale=en-ca&postal_code=${encodeURIComponent(postal)}`;
    const body = rec(await getJson(url));
    const rows = Array.isArray(body?.items) ? body.items : [];
    return rows.flatMap((row) => {
      const item = rec(row);
      const deal = item ? mapFlyerItem(item, merchant, merchantId) : null;
      return deal ? [deal] : [];
    });
  });
}

export async function searchLive(postal: string, query: string): Promise<LiveDeal[]> {
  const url = `${BASE}/items/search?locale=en-ca&postal_code=${encodeURIComponent(postal)}&q=${encodeURIComponent(query)}`;
  const body = rec(await getJson(url));
  const items = Array.isArray(body?.items) ? body.items : [];
  const ecom = Array.isArray(body?.ecom_items) ? body.ecom_items : [];
  const deals: LiveDeal[] = [];
  const seen = new Set<string>();
  for (const row of items) {
    const item = rec(row);
    const deal = item ? mapSearchItem(item, false) : null;
    if (!deal || seen.has(deal.id)) continue;
    seen.add(deal.id);
    deals.push(deal);
  }
  let online = 0;
  for (const row of ecom) {
    if (online >= 12) break;
    const item = rec(row);
    const deal = item ? mapSearchItem(item, true) : null;
    if (!deal || seen.has(deal.id)) continue;
    seen.add(deal.id);
    deals.push(deal);
    online += 1;
  }
  return deals.sort((a, b) => {
    if (a.online !== b.online) return a.online ? 1 : -1;
    return (a.price ?? 1e9) - (b.price ?? 1e9);
  });
}

function postalOrNull(value: unknown) {
  return normalizePostal(typeof value === "string" ? value : "");
}

export const fetchFlyers = createServerFn({ method: "POST" })
  .validator((input: { postal?: string }) => ({ postal: postalOrNull(input?.postal) ?? "" }))
  .handler(async ({ data }) => {
    if (!data.postal) return { ok: false as const, error: "Enter a full Canadian postal code." };
    try {
      const flyers = await liveFlyers(data.postal);
      return { ok: true as const, flyers };
    } catch {
      return { ok: false as const, error: "Couldn't load this week's flyers. Try again." };
    }
  });

export const fetchFlyerDeals = createServerFn({ method: "POST" })
  .validator((input: { postal?: string; flyerId?: string; merchant?: string; merchantId?: string }) => ({
    postal: postalOrNull(input?.postal) ?? "",
    flyerId: typeof input?.flyerId === "string" && /^\d{1,12}$/.test(input.flyerId) ? input.flyerId : "",
    merchant: typeof input?.merchant === "string" ? input.merchant.slice(0, 80) : "Store",
    merchantId: typeof input?.merchantId === "string" ? input.merchantId.slice(0, 20) : "",
  }))
  .handler(async ({ data }) => {
    if (!data.postal || !data.flyerId) {
      return { ok: false as const, error: "That flyer isn't available." };
    }
    try {
      const deals = await liveFlyerItems(data.postal, data.flyerId, data.merchant, data.merchantId);
      return { ok: true as const, deals };
    } catch {
      return { ok: false as const, error: "Couldn't open that flyer. Try again." };
    }
  });

export const searchDeals = createServerFn({ method: "POST" })
  .validator((input: { postal?: string; query?: string }) => ({
    postal: postalOrNull(input?.postal) ?? "",
    query: typeof input?.query === "string" ? input.query.trim().slice(0, 80) : "",
  }))
  .handler(async ({ data }) => {
    if (!data.postal) return { ok: false as const, error: "Enter a full Canadian postal code." };
    if (data.query.length < 2) return { ok: true as const, deals: [] as LiveDeal[] };
    try {
      const key = `q:${dayStamp(data.postal)}:${data.postal}:${data.query.toLowerCase()}`;
      const deals = await cached(key, () => searchLive(data.postal, data.query));
      return { ok: true as const, deals };
    } catch {
      return { ok: false as const, error: "Couldn't search the flyers. Try again." };
    }
  });

export const postalFromCoords = createServerFn({ method: "POST" })
  .validator((input: { lat?: number; lng?: number }) => ({
    lat: Number(input?.lat),
    lng: Number(input?.lng),
  }))
  .handler(async ({ data }) => {
    if (!Number.isFinite(data.lat) || !Number.isFinite(data.lng) || !inServiceArea(data.lat, data.lng)) {
      return { ok: false as const };
    }
    const key = `geo:${data.lat.toFixed(2)}:${data.lng.toFixed(2)}`;
    try {
      const postal = await cached(key, async () => {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${data.lat}&lon=${data.lng}`;
        const res = await fetch(url, {
          headers: {
            Accept: "application/json",
            "User-Agent": "Stingi/1.0 (weekly flyer reader)",
          },
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return "";
        const body = rec(await res.json());
        const address = rec(body?.address);
        return normalizePostal(str(address?.postcode)) ?? "";
      });
      return postal ? { ok: true as const, postal } : { ok: false as const };
    } catch {
      return { ok: false as const };
    }
  });
