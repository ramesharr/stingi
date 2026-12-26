export type LiveFlyer = {
  id: string;
  merchant: string;
  merchantId: string;
  name: string;
  logo: string;
  image: string;
  spread: string;
  path: string;
  width: number;
  height: number;
  resolutions: number[];
  category: string;
  validFrom: string;
  validTo: string;
};

export type Spot = { x: number; y: number; w: number; h: number };

export type LiveDeal = {
  id: string;
  name: string;
  price: number | null;
  regular: number | null;
  percent: number | null;
  merchant: string;
  merchantId: string;
  flyerId: string;
  image: string;
  validFrom: string;
  validTo: string;
  pre: string;
  post: string;
  story: string;
  online: boolean;
  spot?: Spot | null;
};

export const LANE_ORDER = [
  "Groceries",
  "Pharmacy",
  "Home & Garden",
  "Automotive",
  "Electronics",
  "Pets",
  "General Merchandise",
  "Specialty",
  "Sporting Goods",
  "Fashion",
  "Restaurants",
  "Boxing Week",
];

export function whenRange(from: string, to: string, timeZone = "America/Toronto") {
  const start = new Date(from);
  const end = new Date(to);
  if (Number.isNaN(start.getTime())) return "";
  const fmt = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", timeZone });
  if (Number.isNaN(end.getTime())) return fmt.format(start);
  return `${fmt.format(start)} – ${fmt.format(end)}`;
}

function dayStampUtc(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  if (!year || !month || !date) return Number.NaN;
  return Date.UTC(year, month - 1, date);
}

export function daysApart(fromDay: string, toDay: string) {
  const from = dayStampUtc(fromDay);
  const to = dayStampUtc(toDay);
  if (!Number.isFinite(from) || !Number.isFinite(to)) return 99;
  return Math.round((to - from) / 86400000);
}

export function flyerFreshness(from: string, to: string, now = Date.now(), timeZone = "America/Toronto") {
  const today = localDay(now, timeZone);
  const startMs = Date.parse(from);
  const endMs = Date.parse(to);
  const start = Number.isFinite(startMs) ? localDay(startMs, timeZone) : "";
  const end = Number.isFinite(endMs) ? localDay(endMs, timeZone) : "";
  const left = end ? daysApart(today, end) : 99;
  const age = start ? daysApart(start, today) : 99;
  if (left >= 0 && left <= 2) return { tone: "ending" as const, left, age };
  if (age >= 0 && age <= 2 && left > 2) return { tone: "new" as const, left, age };
  return { tone: "steady" as const, left, age };
}

export function compareQuery(name: string) {
  const words = name
    .replace(/[^a-z0-9\s]/gi, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !/^(the|and|with|for|from|pack)$/i.test(word));
  const tail = words.slice(-3);
  return (tail.length ? tail : words).join(" ").slice(0, 48);
}

export function localDay(ms = Date.now(), timeZone = "America/Toronto") {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(ms);
}

function addCalendarDays(day: string, days: number) {
  const [year, month, date] = day.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, date + days));
  return next.toISOString().slice(0, 10);
}

export type FlyerWindow = "current" | "preview" | "expired";

export function windowOf(from: string, to: string, now = Date.now()): FlyerWindow {
  const start = Date.parse(from);
  const end = Date.parse(to);
  if (Number.isFinite(end) && end < now) return "expired";
  if (Number.isFinite(start) && start > now) return "preview";
  return "current";
}

export function opensPhrase(from: string, now = Date.now(), timeZone = "America/Toronto") {
  const start = Date.parse(from);
  if (!Number.isFinite(start)) return "soon";
  const day = localDay(start, timeZone);
  const today = localDay(now, timeZone);
  if (day <= today) return "today";
  if (day === addCalendarDays(today, 1)) return "tomorrow";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    month: "short",
    day: "numeric",
  }).format(start);
}

export function offerScore(deal: LiveDeal): number | null {
  if (deal.price == null || deal.price <= 0) return null;
  const save = deal.regular != null && deal.regular > deal.price ? deal.regular - deal.price : 0;
  const percent =
    deal.percent ??
    (save > 0 && deal.regular ? Math.round((1 - deal.price / deal.regular) * 100) : null);
  const story = deal.story.trim();
  const hasCut = (percent != null && percent >= 5) || save >= 0.5;
  const hasStory = story.length > 2;
  if (!hasCut && !hasStory) return null;
  const vague = /\b(selected|assorted|various)\b/i.test(deal.name) ? 0.55 : 1;
  const points = hasCut ? (percent ?? 0) : 8;
  return (points * 100 + save) * vague;
}

export function topOffers(deals: LiveDeal[], limit = 10) {
  const ranked = deals
    .map((deal) => ({ deal, score: offerScore(deal) }))
    .filter((row): row is { deal: LiveDeal; score: number } => row.score != null)
    .sort((a, b) => b.score - a.score || a.deal.name.localeCompare(b.deal.name));
  const seen = new Set<string>();
  const out: LiveDeal[] = [];
  for (const row of ranked) {
    const key = `${row.deal.name.toLowerCase()}|${row.deal.price}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(row.deal);
    if (out.length === limit) break;
  }
  return out;
}
