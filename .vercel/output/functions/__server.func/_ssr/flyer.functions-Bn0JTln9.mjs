import { t as createServerRpc } from "./createServerRpc-BYs_ScYe.mjs";
import { t as createServerFn } from "./ssr.mjs";
import { _ as windowOf, c as localDay, l as normalizePostal, m as timeZoneForPostal, o as inServiceArea } from "./live-types-BFzwnnev.mjs";
// node_modules/.nitro/vite/services/ssr/assets/flyer.functions-Bn0JTln9.js
function dayStamp(postal) {
	return localDay(Date.now(), timeZoneForPostal(postal));
}
var BASE = "https://backflipp.wishabi.com/flipp";
var UA = "Mozilla/5.0 (compatible; Savr/1.0)";
var cache = /* @__PURE__ */ new Map();
var TTL = 6e5;
async function cached(key, load) {
	const hit = cache.get(key);
	if (hit && Date.now() - hit.at < TTL) return hit.data;
	const data = await load();
	cache.set(key, {
		at: Date.now(),
		data
	});
	if (cache.size > 80) {
		const first = cache.keys().next().value;
		if (first) cache.delete(first);
	}
	return data;
}
async function getJson(url) {
	const res = await fetch(url, {
		headers: {
			Accept: "application/json",
			"User-Agent": UA
		},
		signal: AbortSignal.timeout(14e3)
	});
	if (!res.ok) throw new Error(`flyer ${res.status}`);
	return res.json();
}
function rec(value) {
	return value && typeof value === "object" ? value : null;
}
function str(value) {
	return typeof value === "string" ? value.trim() : "";
}
function num(value) {
	const n = typeof value === "number" ? value : typeof value === "string" ? Number.parseFloat(value.replace(/,/g, "")) : NaN;
	if (!Number.isFinite(n) || n <= 0) return null;
	return Math.round(n * 100) / 100;
}
function safeImage(value) {
	const raw = str(value).replace(/^http:\/\//i, "https://");
	if (!raw) return "";
	try {
		const url = new URL(raw);
		if (url.protocol !== "https:") return "";
		const host = url.hostname;
		return host === "wishabi.net" || host.endsWith(".wishabi.net") || host === "flipp.com" || host.endsWith(".flipp.com") ? url.toString() : "";
	} catch {
		return "";
	}
}
function bestImage(...values) {
	const urls = values.map(safeImage).filter(Boolean);
	return urls.find((url) => url.includes("wishabi.net") && !url.includes("flipp-image-retrieval")) || urls[0] || "";
}
function merchantName(value) {
	if (typeof value === "string") return value.trim();
	const row = rec(value);
	return row ? str(row.name) : "";
}
function percentOf(price, regular, given) {
	if (price && regular && regular > price) return Math.max(1, Math.round((1 - price / regular) * 100));
	const n = typeof given === "number" ? given : Number(given);
	if (Number.isFinite(n) && n >= 1 && n < 100) return Math.round(n);
	return null;
}
function flyerPath(value) {
	const raw = str(value);
	return /^flyers\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\/$/i.test(raw) ? raw.toLowerCase() : "";
}
function coord(value) {
	const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
	if (!Number.isFinite(n) || Math.abs(n) > 2e5) return null;
	return Math.round(n * 100) / 100;
}
function spotOf(raw) {
	const left = coord(raw.left);
	const right = coord(raw.right);
	const top = coord(raw.top);
	const bottom = coord(raw.bottom);
	if (left == null || right == null || top == null || bottom == null) return null;
	const x = Math.min(left, right);
	const w = Math.abs(right - left);
	const y = -Math.max(top, bottom);
	const h = Math.abs(top - bottom);
	if (w < 8 || h < 8 || w > 2e4 || h > 2e4 || y < -200 || y > 2e4) return null;
	return {
		x,
		y,
		w,
		h
	};
}
function flyerDim(value) {
	const n = typeof value === "number" ? value : Number(value);
	if (!Number.isFinite(n) || n < 64 || n > 4e5) return 0;
	return Math.round(n);
}
function flyerLevels(value) {
	if (!Array.isArray(value)) return [];
	const out = [];
	for (const item of value) {
		const n = typeof item === "number" ? item : Number(item);
		if (!Number.isFinite(n) || n <= 0 || n > 128) continue;
		out.push(Math.round(n * 1e3) / 1e3);
		if (out.length === 14) break;
	}
	return out;
}
function fromOrganic(image, folder) {
	if (!image.includes("/web_organic/")) return "";
	return safeImage(image.replace("/web_organic/", `/${folder}/`));
}
function mapFlyer(raw) {
	const id = String(raw.id ?? "");
	const merchant = str(raw.merchant);
	if (!/^\d+$/.test(id) || !merchant) return null;
	const cats = Array.isArray(raw.categories) ? raw.categories.filter((item) => typeof item === "string") : [];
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
		validTo: str(raw.valid_to)
	};
}
function mapSearchItem(raw, online) {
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
		spot: spotOf(raw)
	};
}
function mapFlyerItem(raw, merchant, merchantId) {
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
		spot: spotOf(raw)
	};
}
async function loadFlyers(postal) {
	const body = rec(await getJson(`${BASE}/flyers?locale=en-ca&postal_code=${encodeURIComponent(postal)}`));
	const flyers = (Array.isArray(body?.flyers) ? body.flyers : []).flatMap((row) => {
		const item = rec(row);
		return item ? [item] : [];
	});
	const english = flyers.filter((item) => !str(item.locale).toLowerCase().startsWith("fr"));
	const kept = english.length ? english : flyers;
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const item of kept) {
		const flyer = mapFlyer(item);
		if (!flyer) continue;
		const key = `${flyer.merchant}|${flyer.validFrom}|${flyer.name}`;
		if (seen.has(key)) continue;
		seen.add(key);
		out.push(flyer);
	}
	return out.filter((flyer) => windowOf(flyer.validFrom, flyer.validTo) !== "expired").sort((a, b) => a.merchant.localeCompare(b.merchant));
}
async function liveFlyers(postal) {
	return cached(`flyers:${dayStamp(postal)}:${postal}`, () => loadFlyers(postal));
}
async function liveFlyerItems(postal, flyerId, merchant, merchantId) {
	return cached(`flyer:${dayStamp(postal)}:${postal}:${flyerId}`, async () => {
		const body = rec(await getJson(`${BASE}/flyers/${flyerId}?locale=en-ca&postal_code=${encodeURIComponent(postal)}`));
		return (Array.isArray(body?.items) ? body.items : []).flatMap((row) => {
			const item = rec(row);
			const deal = item ? mapFlyerItem(item, merchant, merchantId) : null;
			return deal ? [deal] : [];
		});
	});
}
async function searchLive(postal, query) {
	const body = rec(await getJson(`${BASE}/items/search?locale=en-ca&postal_code=${encodeURIComponent(postal)}&q=${encodeURIComponent(query)}`));
	const items = Array.isArray(body?.items) ? body.items : [];
	const ecom = Array.isArray(body?.ecom_items) ? body.ecom_items : [];
	const deals = [];
	const seen = /* @__PURE__ */ new Set();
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
function postalOrNull(value) {
	return normalizePostal(typeof value === "string" ? value : "");
}
var fetchFlyers_createServerFn_handler = createServerRpc({
	id: "be3e08990227c3fee7fe5fd1f9b28c19a2cd2e4d88d26bb44edad99d532c8442",
	name: "fetchFlyers",
	filename: "src/lib/flyer.functions.ts"
}, (opts) => fetchFlyers.__executeServer(opts));
var fetchFlyers = createServerFn({ method: "POST" }).validator((input) => ({ postal: postalOrNull(input?.postal) ?? "" })).handler(fetchFlyers_createServerFn_handler, async ({ data }) => {
	if (!data.postal) return {
		ok: false,
		error: "Enter a full Canadian postal code."
	};
	try {
		return {
			ok: true,
			flyers: await liveFlyers(data.postal)
		};
	} catch {
		return {
			ok: false,
			error: "Couldn't load this week's flyers. Try again."
		};
	}
});
var fetchFlyerDeals_createServerFn_handler = createServerRpc({
	id: "fc12382ad191675132b272e1091cef9739b15b0ec9de7359a4bee9b4c21678aa",
	name: "fetchFlyerDeals",
	filename: "src/lib/flyer.functions.ts"
}, (opts) => fetchFlyerDeals.__executeServer(opts));
var fetchFlyerDeals = createServerFn({ method: "POST" }).validator((input) => ({
	postal: postalOrNull(input?.postal) ?? "",
	flyerId: typeof input?.flyerId === "string" && /^\d{1,12}$/.test(input.flyerId) ? input.flyerId : "",
	merchant: typeof input?.merchant === "string" ? input.merchant.slice(0, 80) : "Store",
	merchantId: typeof input?.merchantId === "string" ? input.merchantId.slice(0, 20) : ""
})).handler(fetchFlyerDeals_createServerFn_handler, async ({ data }) => {
	if (!data.postal || !data.flyerId) return {
		ok: false,
		error: "That flyer isn't available."
	};
	try {
		return {
			ok: true,
			deals: await liveFlyerItems(data.postal, data.flyerId, data.merchant, data.merchantId)
		};
	} catch {
		return {
			ok: false,
			error: "Couldn't open that flyer. Try again."
		};
	}
});
var searchDeals_createServerFn_handler = createServerRpc({
	id: "77ee1d982b100448f25f8452c4026bd5fc7c361ba4b8f654322ab92bb9625062",
	name: "searchDeals",
	filename: "src/lib/flyer.functions.ts"
}, (opts) => searchDeals.__executeServer(opts));
var searchDeals = createServerFn({ method: "POST" }).validator((input) => ({
	postal: postalOrNull(input?.postal) ?? "",
	query: typeof input?.query === "string" ? input.query.trim().slice(0, 80) : ""
})).handler(searchDeals_createServerFn_handler, async ({ data }) => {
	if (!data.postal) return {
		ok: false,
		error: "Enter a full Canadian postal code."
	};
	if (data.query.length < 2) return {
		ok: true,
		deals: []
	};
	try {
		return {
			ok: true,
			deals: await cached(`q:${dayStamp(data.postal)}:${data.postal}:${data.query.toLowerCase()}`, () => searchLive(data.postal, data.query))
		};
	} catch {
		return {
			ok: false,
			error: "Couldn't search the flyers. Try again."
		};
	}
});
var postalFromCoords_createServerFn_handler = createServerRpc({
	id: "e88e1c7fac753277929e993b013a49eaad28dd97418306d35d4f7af8b8efd5a9",
	name: "postalFromCoords",
	filename: "src/lib/flyer.functions.ts"
}, (opts) => postalFromCoords.__executeServer(opts));
var postalFromCoords = createServerFn({ method: "POST" }).validator((input) => ({
	lat: Number(input?.lat),
	lng: Number(input?.lng)
})).handler(postalFromCoords_createServerFn_handler, async ({ data }) => {
	if (!Number.isFinite(data.lat) || !Number.isFinite(data.lng) || !inServiceArea(data.lat, data.lng)) return { ok: false };
	const key = `geo:${data.lat.toFixed(2)}:${data.lng.toFixed(2)}`;
	try {
		const postal = await cached(key, async () => {
			const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&lat=${data.lat}&lon=${data.lng}`;
			const res = await fetch(url, {
				headers: {
					Accept: "application/json",
					"User-Agent": "Savr/1.0 (weekly flyer reader)"
				},
				signal: AbortSignal.timeout(8e3)
			});
			if (!res.ok) return "";
			const address = rec(rec(await res.json())?.address);
			return normalizePostal(str(address?.postcode)) ?? "";
		});
		return postal ? {
			ok: true,
			postal
		} : { ok: false };
	} catch {
		return { ok: false };
	}
});
export { fetchFlyerDeals_createServerFn_handler, fetchFlyers_createServerFn_handler, postalFromCoords_createServerFn_handler, searchDeals_createServerFn_handler };
