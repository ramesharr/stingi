// node_modules/.nitro/vite/services/ssr/assets/live-types-BFzwnnev.js
var PLACES = [
	{
		id: "vancouver",
		name: "Vancouver",
		postal: "V6B2W9",
		prefix: "V6",
		lat: 49.282,
		lng: -123.121
	},
	{
		id: "victoria",
		name: "Victoria",
		postal: "V8W1P6",
		prefix: "V8W",
		lat: 48.428,
		lng: -123.365
	},
	{
		id: "kelowna",
		name: "Kelowna",
		postal: "V1Y6N2",
		prefix: "V1Y",
		lat: 49.888,
		lng: -119.496
	},
	{
		id: "calgary",
		name: "Calgary",
		postal: "T2P2M5",
		prefix: "T2P",
		lat: 51.045,
		lng: -114.063
	},
	{
		id: "edmonton",
		name: "Edmonton",
		postal: "T5J0N3",
		prefix: "T5J",
		lat: 53.546,
		lng: -113.494
	},
	{
		id: "saskatoon",
		name: "Saskatoon",
		postal: "S7K1J9",
		prefix: "S7K",
		lat: 52.133,
		lng: -106.67
	},
	{
		id: "regina",
		name: "Regina",
		postal: "S4P2Z8",
		prefix: "S4P",
		lat: 50.445,
		lng: -104.618
	},
	{
		id: "winnipeg",
		name: "Winnipeg",
		postal: "R3C1A5",
		prefix: "R3C",
		lat: 49.895,
		lng: -97.138
	},
	{
		id: "thunderbay",
		name: "Thunder Bay",
		postal: "P7B5E1",
		prefix: "P7B",
		lat: 48.38,
		lng: -89.247
	},
	{
		id: "windsor",
		name: "Windsor",
		postal: "N9A6J3",
		prefix: "N9A",
		lat: 42.317,
		lng: -83.035
	},
	{
		id: "london",
		name: "London",
		postal: "N6A5P6",
		prefix: "N6A",
		lat: 42.984,
		lng: -81.245
	},
	{
		id: "hamilton",
		name: "Hamilton",
		postal: "L8P1A1",
		prefix: "L8P",
		lat: 43.256,
		lng: -79.871
	},
	{
		id: "mississauga",
		name: "Mississauga",
		postal: "L5B2C9",
		prefix: "L5",
		lat: 43.589,
		lng: -79.644
	},
	{
		id: "brampton",
		name: "Brampton",
		postal: "L6Y5N2",
		prefix: "L6Y",
		lat: 43.731,
		lng: -79.762
	},
	{
		id: "oakville",
		name: "Oakville",
		postal: "L6H3H3",
		prefix: "L6H",
		lat: 43.467,
		lng: -79.688
	},
	{
		id: "toronto",
		name: "Toronto",
		postal: "M5V2T6",
		prefix: "M5",
		lat: 43.653,
		lng: -79.383
	},
	{
		id: "ottawa",
		name: "Ottawa",
		postal: "K1P1J1",
		prefix: "K1P",
		lat: 45.421,
		lng: -75.697
	},
	{
		id: "montreal",
		name: "Montreal",
		postal: "H3B4W8",
		prefix: "H3B",
		lat: 45.501,
		lng: -73.567
	},
	{
		id: "quebec",
		name: "Quebec City",
		postal: "G1R4P5",
		prefix: "G1R",
		lat: 46.813,
		lng: -71.208
	},
	{
		id: "halifax",
		name: "Halifax",
		postal: "B3J3K5",
		prefix: "B3J",
		lat: 44.648,
		lng: -63.575
	},
	{
		id: "moncton",
		name: "Moncton",
		postal: "E1C1E8",
		prefix: "E1C",
		lat: 46.087,
		lng: -64.778
	},
	{
		id: "charlottetown",
		name: "Charlottetown",
		postal: "C1A4P3",
		prefix: "C1A",
		lat: 46.238,
		lng: -63.131
	},
	{
		id: "stjohns",
		name: "St. John's",
		postal: "A1C5S2",
		prefix: "A1C",
		lat: 47.561,
		lng: -52.712
	},
	{
		id: "whitehorse",
		name: "Whitehorse",
		postal: "Y1A2C6",
		prefix: "Y1A",
		lat: 60.721,
		lng: -135.057
	},
	{
		id: "yellowknife",
		name: "Yellowknife",
		postal: "X1A2N1",
		prefix: "X1A",
		lat: 62.454,
		lng: -114.372
	}
];
var REGIONS = {
	A: "Newfoundland and Labrador",
	B: "Nova Scotia",
	C: "Prince Edward Island",
	E: "New Brunswick",
	G: "Quebec",
	H: "Quebec",
	J: "Quebec",
	K: "Ontario",
	L: "Ontario",
	M: "Ontario",
	N: "Ontario",
	P: "Ontario",
	R: "Manitoba",
	S: "Saskatchewan",
	T: "Alberta",
	V: "British Columbia",
	X: "Northwest Territories",
	Y: "Yukon"
};
var TIME_ZONES = {
	A: "America/St_Johns",
	B: "America/Halifax",
	C: "America/Halifax",
	E: "America/Moncton",
	G: "America/Toronto",
	H: "America/Toronto",
	J: "America/Toronto",
	K: "America/Toronto",
	L: "America/Toronto",
	M: "America/Toronto",
	N: "America/Toronto",
	P: "America/Toronto",
	R: "America/Winnipeg",
	S: "America/Regina",
	T: "America/Edmonton",
	V: "America/Vancouver",
	X: "America/Yellowknife",
	Y: "America/Whitehorse"
};
function placeById(id) {
	return PLACES.find((place) => place.id === id) ?? PLACES.find((place) => place.id === "mississauga") ?? PLACES[0];
}
function inServiceArea(lat, lng) {
	return lat >= 41.6 && lat <= 83.3 && lng >= -141.1 && lng <= -52.5;
}
function normalizePostal(raw) {
	const code = raw.replace(/\s+/g, "").toUpperCase();
	if (!/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(code)) return null;
	return code;
}
function formatPostal(code) {
	const clean = code.replace(/\s+/g, "").toUpperCase();
	if (clean.length !== 6) return clean;
	return `${clean.slice(0, 3)} ${clean.slice(3)}`;
}
function timeZoneForPostal(postal) {
	return TIME_ZONES[postal.replace(/\s+/g, "").toUpperCase()[0] ?? ""] ?? "America/Toronto";
}
function regionName(postal) {
	return REGIONS[postal.replace(/\s+/g, "").toUpperCase()[0] ?? ""] ?? "Canada";
}
function placeFromPostal(raw) {
	const code = raw.replace(/\s+/g, "").toUpperCase();
	if (code.length < 3) return null;
	let best = null;
	for (const place of PLACES) {
		if (!code.startsWith(place.prefix)) continue;
		if (!best || place.prefix.length > best.prefix.length) best = place;
	}
	return best;
}
function labelForPostal(postal) {
	return placeFromPostal(postal)?.name ?? regionName(postal);
}
var LANE_ORDER = [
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
	"Boxing Week"
];
function whenRange(from, to, timeZone = "America/Toronto") {
	const start = new Date(from);
	const end = new Date(to);
	if (Number.isNaN(start.getTime())) return "";
	const fmt = new Intl.DateTimeFormat("en-CA", {
		month: "short",
		day: "numeric",
		timeZone
	});
	if (Number.isNaN(end.getTime())) return fmt.format(start);
	return `${fmt.format(start)} – ${fmt.format(end)}`;
}
function dayStampUtc(day) {
	const [year, month, date] = day.split("-").map(Number);
	if (!year || !month || !date) return NaN;
	return Date.UTC(year, month - 1, date);
}
function daysApart(fromDay, toDay) {
	const from = dayStampUtc(fromDay);
	const to = dayStampUtc(toDay);
	if (!Number.isFinite(from) || !Number.isFinite(to)) return 99;
	return Math.round((to - from) / 864e5);
}
function flyerFreshness(from, to, now = Date.now(), timeZone = "America/Toronto") {
	const today = localDay(now, timeZone);
	const startMs = Date.parse(from);
	const endMs = Date.parse(to);
	const start = Number.isFinite(startMs) ? localDay(startMs, timeZone) : "";
	const end = Number.isFinite(endMs) ? localDay(endMs, timeZone) : "";
	const left = end ? daysApart(today, end) : 99;
	const age = start ? daysApart(start, today) : 99;
	if (left >= 0 && left <= 2) return {
		tone: "ending",
		left,
		age
	};
	if (age >= 0 && age <= 2 && left > 2) return {
		tone: "new",
		left,
		age
	};
	return {
		tone: "steady",
		left,
		age
	};
}
function compareQuery(name) {
	const words = name.replace(/[^a-z0-9\s]/gi, " ").split(/\s+/).filter((word) => word.length > 2 && !/^(the|and|with|for|from|pack)$/i.test(word));
	const tail = words.slice(-3);
	return (tail.length ? tail : words).join(" ").slice(0, 48);
}
function localDay(ms = Date.now(), timeZone = "America/Toronto") {
	return new Intl.DateTimeFormat("en-CA", {
		timeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).format(ms);
}
function addCalendarDays(day, days) {
	const [year, month, date] = day.split("-").map(Number);
	return new Date(Date.UTC(year, month - 1, date + days)).toISOString().slice(0, 10);
}
function windowOf(from, to, now = Date.now()) {
	const start = Date.parse(from);
	const end = Date.parse(to);
	if (Number.isFinite(end) && end < now) return "expired";
	if (Number.isFinite(start) && start > now) return "preview";
	return "current";
}
function opensPhrase(from, now = Date.now(), timeZone = "America/Toronto") {
	const start = Date.parse(from);
	if (!Number.isFinite(start)) return "soon";
	const day = localDay(start, timeZone);
	const today = localDay(now, timeZone);
	if (day <= today) return "today";
	if (day === addCalendarDays(today, 1)) return "tomorrow";
	return new Intl.DateTimeFormat("en-CA", {
		timeZone,
		month: "short",
		day: "numeric"
	}).format(start);
}
function offerScore(deal) {
	if (deal.price == null || deal.price <= 0) return null;
	const save = deal.regular != null && deal.regular > deal.price ? deal.regular - deal.price : 0;
	const percent = deal.percent ?? (save > 0 && deal.regular ? Math.round((1 - deal.price / deal.regular) * 100) : null);
	const story = deal.story.trim();
	const hasCut = percent != null && percent >= 5 || save >= .5;
	const hasStory = story.length > 2;
	if (!hasCut && !hasStory) return null;
	const vague = /\b(selected|assorted|various)\b/i.test(deal.name) ? .55 : 1;
	return ((hasCut ? percent ?? 0 : 8) * 100 + save) * vague;
}
function topOffers(deals, limit = 10) {
	const ranked = deals.map((deal) => ({
		deal,
		score: offerScore(deal)
	})).filter((row) => row.score != null).sort((a, b) => b.score - a.score || a.deal.name.localeCompare(b.deal.name));
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const row of ranked) {
		const key = `${row.deal.name.toLowerCase()}|${row.deal.price}`;
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(row.deal);
		if (out.length === limit) break;
	}
	return out;
}
export { windowOf as _, formatPostal as a, localDay as c, opensPhrase as d, placeById as f, whenRange as g, topOffers as h, flyerFreshness as i, normalizePostal as l, timeZoneForPostal as m, PLACES as n, inServiceArea as o, placeFromPostal as p, compareQuery as r, labelForPostal as s, LANE_ORDER as t, offerScore as u };
