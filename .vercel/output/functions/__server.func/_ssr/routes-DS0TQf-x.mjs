import { r as __toESM } from "../_runtime.mjs";
import { f as require_jsx_runtime, p as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Plus, c as ListChecks, i as Search, l as Heart, o as Newspaper, r as Sparkles, s as Minus, t as X, u as Check } from "../_libs/lucide-react.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { _ as windowOf, a as formatPostal, c as localDay, d as opensPhrase, f as placeById, g as whenRange, h as topOffers, i as flyerFreshness, l as normalizePostal, m as timeZoneForPostal, n as PLACES, o as inServiceArea, p as placeFromPostal, r as compareQuery, s as labelForPostal, t as LANE_ORDER } from "./live-types-BFzwnnev.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { c as postalFromCoords, d as searchDeals, i as fetchFlyers, l as priceLabel, n as createSsrRpc, p as unitRead, r as fetchFlyerDeals, s as perPound, t as compareKey, u as sameMeasure } from "./unit-CPaq-MeI.mjs";
import { t as createServerFn } from "./ssr.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { n as Route } from "./router-Dq5VruYA.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-DS0TQf-x.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function merchantKey(merchant) {
	return merchant.trim().toLowerCase();
}
function keepDeals(deals, items, extra) {
	const next = extra ? {
		...deals,
		[extra.id]: extra
	} : { ...deals };
	const keys = Object.keys(next);
	if (keys.length <= 180) return next;
	const keep = new Set(items.map((item) => item.dealId));
	if (extra) keep.add(extra.id);
	for (const key of keys) {
		if (keep.has(key)) continue;
		delete next[key];
		if (Object.keys(next).length <= 160) break;
	}
	return next;
}
var useSavr = create()(persist((set) => ({
	items: [],
	deals: {},
	messages: [],
	cache: {},
	placeId: "mississauga",
	postal: "L5B2C9",
	placeLocked: false,
	favorites: [],
	watches: [],
	setPlace: (placeId, locked = false) => {
		const place = placeById(placeId);
		set({
			placeId: place.id,
			postal: place.postal,
			placeLocked: locked
		});
	},
	setPostal: (postal, locked = false) => {
		set({
			postal,
			placeLocked: locked,
			placeId: placeFromPostal(postal)?.id ?? ""
		});
	},
	remember: (deal) => set((s) => ({ deals: keepDeals(s.deals, s.items, deal) })),
	toggle: (deal) => set((s) => {
		if (s.items.some((item) => item.dealId === deal.id)) return { items: s.items.filter((item) => item.dealId !== deal.id) };
		const items = [...s.items, {
			dealId: deal.id,
			qty: 1,
			checked: false
		}];
		return {
			items,
			deals: keepDeals(s.deals, items, deal)
		};
	}),
	swapDeal: (fromId, toId, qty) => set((s) => {
		const moving = s.items.find((item) => item.dealId === fromId);
		if (!moving || fromId === toId) return s;
		const nextQty = Math.min(99, Math.max(1, qty || moving.qty));
		if (s.items.some((item) => item.dealId === toId)) return { items: s.items.filter((item) => item.dealId !== fromId).map((item) => item.dealId === toId ? {
			...item,
			qty: Math.min(99, item.qty + nextQty)
		} : item) };
		return { items: s.items.map((item) => item.dealId === fromId ? {
			...item,
			dealId: toId,
			qty: nextQty
		} : item) };
	}),
	setQty: (dealId, qty) => set((s) => ({ items: s.items.map((item) => item.dealId === dealId ? {
		...item,
		qty: Math.min(99, Math.max(1, qty))
	} : item) })),
	check: (dealId, checked) => set((s) => ({ items: s.items.map((item) => item.dealId === dealId ? {
		...item,
		checked
	} : item) })),
	clearChecked: () => set((s) => ({ items: s.items.filter((item) => !item.checked) })),
	pushMessage: (msg) => set((s) => ({ messages: [...s.messages, msg].slice(-16) })),
	clearMessages: () => set({ messages: [] }),
	putCache: (key, entry) => set((s) => {
		const next = {
			...s.cache,
			[key]: entry
		};
		const keys = Object.keys(next);
		if (keys.length > 20) delete next[keys[0]];
		return { cache: next };
	}),
	toggleFavorite: (merchant) => set((s) => {
		const key = merchantKey(merchant);
		const favorites = s.favorites ?? [];
		return { favorites: favorites.includes(key) ? favorites.filter((item) => item !== key) : [...favorites, key] };
	}),
	addWatch: (watch) => set((s) => {
		return { watches: [...(s.watches ?? []).filter((item) => item.query.toLowerCase() !== watch.query.toLowerCase()), watch].slice(-12) };
	}),
	markWatch: (id, day) => set((s) => ({ watches: (s.watches ?? []).map((watch) => watch.id === id ? {
		...watch,
		lastDay: day
	} : watch) })),
	removeWatch: (id) => set((s) => ({ watches: (s.watches ?? []).filter((watch) => watch.id !== id) })),
	dropExpired: () => set((s) => {
		const dead = new Set(Object.values(s.deals).filter((deal) => windowOf(deal.validFrom, deal.validTo) === "expired").map((deal) => deal.id));
		if (!dead.size) return s;
		const deals = { ...s.deals };
		for (const id of dead) delete deals[id];
		return {
			deals,
			items: s.items.filter((item) => !dead.has(item.dealId))
		};
	})
}), {
	name: "savr-v2",
	partialize: (s) => ({
		items: s.items,
		deals: s.deals,
		messages: s.messages,
		cache: s.cache,
		placeId: s.placeId,
		postal: s.postal,
		placeLocked: s.placeLocked,
		favorites: s.favorites ?? [],
		watches: s.watches ?? []
	})
}));
function heartList(value) {
	if (!Array.isArray(value)) return [];
	const out = [];
	for (const item of value) {
		if (typeof item !== "string") continue;
		const name = item.trim().toLowerCase().slice(0, 80);
		if (name.length < 2 || out.includes(name)) continue;
		out.push(name);
		if (out.length === 20) break;
	}
	return out;
}
var askShopper = createServerFn({ method: "POST" }).validator((input) => {
	return {
		message: typeof input?.message === "string" ? input.message.slice(0, 400) : "",
		postal: normalizePostal(typeof input?.postal === "string" ? input.postal : "") ?? "",
		list: (Array.isArray(input?.list) ? input.list.slice(0, 40) : []).flatMap((row) => {
			if (!row || typeof row.name !== "string" || typeof row.merchant !== "string") return [];
			const qty = Number.isFinite(row.qty) ? Math.min(99, Math.max(1, Math.round(row.qty))) : 1;
			return [{
				name: row.name.slice(0, 140),
				merchant: row.merchant.slice(0, 80),
				qty,
				checked: Boolean(row.checked)
			}];
		}),
		history: (Array.isArray(input?.history) ? input.history : []).flatMap((turn) => {
			if (!turn || turn.role !== "user" && turn.role !== "grok" || typeof turn.text !== "string") return [];
			const text = turn.text.replace(/\s+/g, " ").trim().slice(0, 240);
			if (text.length < 2) return [];
			return [{
				role: turn.role,
				text
			}];
		}).slice(-6),
		favorites: heartList(input?.favorites)
	};
}).handler(createSsrRpc("ab5da1072cde7e46e55c299bbbea6af8e514247f5b678e65288bcf5e00ff182b"));
function cleanNoteDeal(value) {
	if (!value || typeof value !== "object") return null;
	const row = value;
	const name = typeof row.name === "string" ? row.name.replace(/\s+/g, " ").trim().slice(0, 140) : "";
	if (name.length < 2) return null;
	const numOr = (item) => {
		const n = typeof item === "number" ? item : NaN;
		return Number.isFinite(n) && n > 0 && n < 1e5 ? Math.round(n * 100) / 100 : null;
	};
	const percent = numOr(row.percent);
	return {
		name,
		price: numOr(row.price),
		regular: numOr(row.regular),
		percent: percent != null && percent < 100 ? Math.round(percent) : null,
		story: typeof row.story === "string" ? row.story.replace(/\s+/g, " ").trim().slice(0, 80) : "",
		validFrom: typeof row.validFrom === "string" ? row.validFrom.slice(0, 40) : "",
		validTo: typeof row.validTo === "string" ? row.validTo.slice(0, 40) : ""
	};
}
var summarizeStore = createServerFn({ method: "POST" }).validator((input) => {
	const postal = normalizePostal(typeof input?.postal === "string" ? input.postal : "") ?? "";
	const merchant = typeof input?.merchant === "string" ? input.merchant.replace(/\s+/g, " ").trim().slice(0, 80) : "";
	const deals = (Array.isArray(input?.deals) ? input.deals.slice(0, 8) : []).flatMap((row) => {
		const deal = cleanNoteDeal(row);
		return deal ? [deal] : [];
	});
	return {
		postal,
		merchant,
		preview: Boolean(input?.preview),
		deals
	};
}).handler(createSsrRpc("02cd3b6ed991928eeed60af263bb69c3fe02a79a2b6bc6cd29dbe776729e8696"));
var priceBasket = createServerFn({ method: "POST" }).validator((input) => {
	return {
		postal: normalizePostal(typeof input?.postal === "string" ? input.postal : "") ?? "",
		lines: (Array.isArray(input?.lines) ? input.lines : []).flatMap((line) => {
			if (!line || typeof line.name !== "string") return [];
			const name = line.name.replace(/\s+/g, " ").trim().slice(0, 140);
			if (name.length < 2) return [];
			return [{
				name,
				qty: Number.isFinite(line.qty) ? Math.min(99, Math.max(1, Math.round(Number(line.qty)))) : 1,
				pre: typeof line.pre === "string" ? line.pre.slice(0, 40) : "",
				post: typeof line.post === "string" ? line.post.slice(0, 40) : ""
			}];
		}).slice(0, 12)
	};
}).handler(createSsrRpc("d4e2894133a354460a9fdbea2ba9b1424f9ead5c024f8d26f4669152e3ff111f"));
function uid$1() {
	return Math.random().toString(36).slice(2, 10);
}
function watchAsk(message) {
	const match = message.match(/\b(?:tell me when|let me know when|alert me when|ping me when|watch)\s+(.+?)\s+(?:is\s+)?(?:under|below|less than|cheaper than)\s*\$?\s*(\d{1,4}(?:\.\d{1,2})?)/i);
	if (!match) return null;
	const query = match[1].replace(/\b(a|an|the|some|my)\b/gi, " ").replace(/\s+/g, " ").trim();
	const under = Number(match[2]);
	if (query.length < 2 || !Number.isFinite(under) || under <= 0 || under > 1e4) return null;
	return {
		query: query.slice(0, 60),
		under
	};
}
function useAskShopper() {
	const [pending, setPending] = (0, import_react.useState)(false);
	const lock = (0, import_react.useRef)(false);
	async function ask(message) {
		const text = message.trim();
		if (text.length < 2 || lock.current) return;
		lock.current = true;
		setPending(true);
		const state = useSavr.getState();
		const list = state.items.flatMap((item) => {
			const deal = state.deals[item.dealId];
			if (!deal) return [];
			return [{
				name: deal.name,
				merchant: deal.merchant,
				qty: item.qty,
				checked: item.checked
			}];
		});
		const history = state.messages.slice(-6).map((msg) => ({
			role: msg.role,
			text: msg.text.slice(0, 240)
		}));
		const favorites = state.favorites ?? [];
		const watch = watchAsk(text);
		if (watch) state.addWatch({
			id: uid$1(),
			query: watch.query,
			under: watch.under,
			lastDay: localDay(Date.now(), timeZoneForPostal(state.postal))
		});
		const key = [
			"wait17",
			state.postal,
			text.toLowerCase(),
			favorites.join(","),
			history.map((turn) => turn.text.toLowerCase()).join("~"),
			list.map((row) => `${row.merchant}:${row.name}:${row.qty}:${row.checked ? 1 : 0}`).join("|")
		].join("::");
		state.pushMessage({
			id: uid$1(),
			role: "user",
			text
		});
		try {
			const cached = useSavr.getState().cache[key];
			if (cached) {
				for (const pick of cached.picks) useSavr.getState().remember(pick.deal);
				useSavr.getState().pushMessage({
					id: uid$1(),
					role: "grok",
					text: cached.reply,
					picks: cached.picks,
					table: cached.table
				});
				return;
			}
			const result = await askShopper({ data: {
				message: text,
				postal: state.postal,
				list,
				history,
				favorites
			} });
			if (!result.ok) {
				useSavr.getState().pushMessage({
					id: uid$1(),
					role: "grok",
					text: result.error,
					picks: [],
					error: true
				});
				return;
			}
			const picks = result.picks;
			for (const pick of picks) useSavr.getState().remember(pick.deal);
			const reply = watch ? `${result.reply} I'll check ${watch.query} once a day and only ping you if it is at or under $${watch.under.toFixed(2)}.` : result.reply;
			useSavr.getState().putCache(key, {
				reply,
				picks,
				table: result.table
			});
			useSavr.getState().pushMessage({
				id: uid$1(),
				role: "grok",
				text: reply,
				picks,
				table: result.table
			});
		} catch {
			useSavr.getState().pushMessage({
				id: uid$1(),
				role: "grok",
				text: "Couldn't reach the shopper. Try again in a moment.",
				picks: [],
				error: true
			});
		} finally {
			lock.current = false;
			setPending(false);
		}
	}
	return {
		ask,
		pending
	};
}
function useAutoPlace() {
	const placeId = useSavr((s) => s.placeId);
	const postal = useSavr((s) => s.postal);
	const placeLocked = useSavr((s) => s.placeLocked);
	const setPlace = useSavr((s) => s.setPlace);
	const setPostal = useSavr((s) => s.setPostal);
	const [locating, setLocating] = (0, import_react.useState)(false);
	const [fromGps, setFromGps] = (0, import_react.useState)(false);
	const locate = (0, import_react.useCallback)(() => {
		if (typeof navigator === "undefined" || !navigator.geolocation) return;
		setLocating(true);
		navigator.geolocation.getCurrentPosition((pos) => {
			const { latitude, longitude } = pos.coords;
			if (useSavr.getState().placeLocked || !inServiceArea(latitude, longitude)) {
				setLocating(false);
				return;
			}
			postalFromCoords({ data: {
				lat: latitude,
				lng: longitude
			} }).then((result) => {
				if (result.ok && !useSavr.getState().placeLocked) {
					useSavr.getState().setPostal(result.postal, false);
					setFromGps(true);
				}
			}).finally(() => setLocating(false));
		}, () => setLocating(false), {
			enableHighAccuracy: false,
			timeout: 8e3,
			maximumAge: 3e5
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (!placeLocked) locate();
	}, [locate, placeLocked]);
	return {
		place: placeById(placeId),
		postal,
		locating,
		fromGps,
		locate: () => {
			setPostal(postal, false);
			locate();
		},
		choose: (id) => {
			setFromGps(false);
			setPlace(id, true);
		},
		usePostal: (next) => {
			setFromGps(false);
			setPostal(next, true);
		}
	};
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function money(n) {
	return `$${n.toFixed(2)}`;
}
function uid() {
	return Math.random().toString(36).slice(2, 10);
}
function useWatchChecks(postal) {
	const watches = useSavr((s) => s.watches ?? []);
	const started = (0, import_react.useRef)("");
	const today = localDay(Date.now(), timeZoneForPostal(postal || "L5B2C9"));
	const dueIds = watches.filter((watch) => watch.lastDay !== today).map((watch) => watch.id).join("|");
	(0, import_react.useEffect)(() => {
		if (!postal || !dueIds || started.current === `${postal}:${dueIds}`) return;
		started.current = `${postal}:${dueIds}`;
		const due = (useSavr.getState().watches ?? []).filter((watch) => watch.lastDay !== today);
		for (const watch of due) useSavr.getState().markWatch(watch.id, today);
		(async () => {
			for (const watch of due) try {
				const result = await searchDeals({ data: {
					postal,
					query: watch.query
				} });
				if (!result.ok) continue;
				const hit = result.deals.filter((deal) => deal.price != null && deal.price <= watch.under && windowOf(deal.validFrom, deal.validTo) === "current" && !deal.online).sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9))[0];
				if (!hit) continue;
				useSavr.getState().remember(hit);
				useSavr.getState().pushMessage({
					id: uid(),
					role: "grok",
					text: `${watch.query} is ${money(hit.price ?? 0)} at ${hit.merchant}. That is at or under ${money(watch.under)}.`,
					picks: [{
						id: hit.id,
						note: "Watch hit",
						deal: hit
					}]
				});
			} catch {}
		})();
	}, [
		postal,
		dueIds,
		today
	]);
}
var TTL = 6e5;
var REFRESH_MS = 6e5;
var flyersMem = /* @__PURE__ */ new Map();
var dealsMem = /* @__PURE__ */ new Map();
function useTick(everyMs) {
	const [tick, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		if (!everyMs) return;
		const id = window.setInterval(() => setTick((n) => n + 1), everyMs);
		return () => window.clearInterval(id);
	}, [everyMs]);
	return {
		tick,
		retry: () => setTick((n) => n + 1)
	};
}
function useLocalDay(postal) {
	const timeZone = timeZoneForPostal(postal);
	const [day, setDay] = (0, import_react.useState)(() => localDay(Date.now(), timeZone));
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => setDay(localDay(Date.now(), timeZone)), 6e4);
		return () => window.clearInterval(id);
	}, [timeZone]);
	return day;
}
function liveDeals(deals) {
	return deals.filter((deal) => windowOf(deal.validFrom, deal.validTo) !== "expired");
}
function useLiveFlyers(postal) {
	const { tick, retry } = useTick(REFRESH_MS);
	const day = useLocalDay(postal);
	const requestKey = `${day}:${postal}`;
	const seenKey = (0, import_react.useRef)("");
	const [state, setState] = (0, import_react.useState)({
		status: "loading",
		data: [],
		error: ""
	});
	(0, import_react.useEffect)(() => {
		let cancel = false;
		const samePlace = seenKey.current === requestKey;
		seenKey.current = requestKey;
		const hit = flyersMem.get(requestKey);
		if (hit && Date.now() - hit.at < TTL && tick === 0) {
			setState({
				status: "ready",
				data: hit.flyers,
				error: ""
			});
			return;
		}
		setState((prev) => ({
			status: samePlace && prev.data.length ? "ready" : "loading",
			data: samePlace ? prev.data : [],
			error: ""
		}));
		fetchFlyers({ data: { postal } }).then((result) => {
			if (cancel) return;
			if (!result.ok) {
				setState((prev) => prev.data.length ? {
					status: "ready",
					data: prev.data,
					error: ""
				} : {
					status: "error",
					data: [],
					error: result.error
				});
				return;
			}
			flyersMem.set(requestKey, {
				at: Date.now(),
				flyers: result.flyers
			});
			setState({
				status: "ready",
				data: result.flyers,
				error: ""
			});
		}).catch(() => {
			if (cancel) return;
			setState((prev) => prev.data.length ? {
				status: "ready",
				data: prev.data,
				error: ""
			} : {
				status: "error",
				data: [],
				error: "Couldn't load this week's flyers."
			});
		});
		return () => {
			cancel = true;
		};
	}, [
		postal,
		tick,
		day,
		requestKey
	]);
	const flyers = state.data.filter((flyer) => windowOf(flyer.validFrom, flyer.validTo) !== "expired");
	return {
		...state,
		data: flyers,
		flyers,
		retry
	};
}
function useLiveSearch(postal, query) {
	const { tick, retry } = useTick();
	const day = useLocalDay(postal);
	const q = query.trim();
	const [state, setState] = (0, import_react.useState)({
		status: q.length < 2 ? "idle" : "loading",
		data: [],
		error: ""
	});
	(0, import_react.useEffect)(() => {
		if (q.length < 2) {
			setState({
				status: "idle",
				data: [],
				error: ""
			});
			return;
		}
		let cancel = false;
		const key = `${day}:${postal}:${q.toLowerCase()}`;
		const hit = dealsMem.get(key);
		if (hit && Date.now() - hit.at < TTL && tick === 0) {
			setState({
				status: "ready",
				data: hit.deals,
				error: ""
			});
			return;
		}
		setState({
			status: "loading",
			data: [],
			error: ""
		});
		searchDeals({ data: {
			postal,
			query: q
		} }).then((result) => {
			if (cancel) return;
			if (!result.ok) {
				setState({
					status: "error",
					data: [],
					error: result.error
				});
				return;
			}
			dealsMem.set(key, {
				at: Date.now(),
				deals: result.deals
			});
			setState({
				status: "ready",
				data: result.deals,
				error: ""
			});
		}).catch(() => {
			if (!cancel) setState({
				status: "error",
				data: [],
				error: "Couldn't search the flyers."
			});
		});
		return () => {
			cancel = true;
		};
	}, [
		postal,
		q,
		tick,
		day
	]);
	const deals = liveDeals(state.data);
	return {
		...state,
		data: deals,
		deals,
		retry
	};
}
function useFlyerDeals(postal, flyer) {
	const { tick, retry } = useTick();
	const day = useLocalDay(postal);
	const [state, setState] = (0, import_react.useState)({
		status: flyer ? "loading" : "idle",
		data: [],
		error: ""
	});
	(0, import_react.useEffect)(() => {
		if (!flyer) return;
		let cancel = false;
		const key = `${day}:${postal}:${flyer.id}`;
		const hit = dealsMem.get(key);
		if (hit && Date.now() - hit.at < TTL && tick === 0) {
			setState({
				status: "ready",
				data: hit.deals,
				error: ""
			});
			return;
		}
		setState({
			status: "loading",
			data: [],
			error: ""
		});
		fetchFlyerDeals({ data: {
			postal,
			flyerId: flyer.id,
			merchant: flyer.merchant,
			merchantId: flyer.merchantId
		} }).then((result) => {
			if (cancel) return;
			if (!result.ok) {
				setState({
					status: "error",
					data: [],
					error: result.error
				});
				return;
			}
			dealsMem.set(key, {
				at: Date.now(),
				deals: result.deals
			});
			setState({
				status: "ready",
				data: result.deals,
				error: ""
			});
		}).catch(() => {
			if (!cancel) setState({
				status: "error",
				data: [],
				error: "Couldn't open that flyer."
			});
		});
		return () => {
			cancel = true;
		};
	}, [
		postal,
		flyer?.id,
		flyer?.merchant,
		flyer?.merchantId,
		tick,
		day
	]);
	const deals = liveDeals(state.data);
	return {
		...state,
		data: deals,
		deals,
		retry
	};
}
function useFlyerBundle(postal, flyers) {
	const { tick, retry } = useTick();
	const day = useLocalDay(postal);
	const key = flyers.map((flyer) => flyer.id).join(",");
	const listRef = (0, import_react.useRef)(flyers);
	listRef.current = flyers;
	const [state, setState] = (0, import_react.useState)({
		status: flyers.length ? "loading" : "ready",
		data: [],
		error: ""
	});
	(0, import_react.useEffect)(() => {
		const list = listRef.current;
		if (!list.length) {
			setState({
				status: "ready",
				data: [],
				error: ""
			});
			return;
		}
		let cancel = false;
		const cached = list.map((flyer) => dealsMem.get(`${day}:${postal}:${flyer.id}`));
		if (cached.every((hit) => hit && Date.now() - hit.at < TTL) && tick === 0) {
			setState({
				status: "ready",
				data: cached.flatMap((hit) => hit?.deals ?? []),
				error: ""
			});
			return;
		}
		setState({
			status: "loading",
			data: [],
			error: ""
		});
		Promise.all(list.map((flyer) => fetchFlyerDeals({ data: {
			postal,
			flyerId: flyer.id,
			merchant: flyer.merchant,
			merchantId: flyer.merchantId
		} }))).then((results) => {
			if (cancel) return;
			const deals = [];
			let error = "";
			results.forEach((result, index) => {
				if (!result.ok) {
					error = result.error;
					return;
				}
				const flyer = list[index];
				if (flyer) dealsMem.set(`${day}:${postal}:${flyer.id}`, {
					at: Date.now(),
					deals: result.deals
				});
				deals.push(...result.deals);
			});
			if (!deals.length && error) setState({
				status: "error",
				data: [],
				error
			});
			else setState({
				status: "ready",
				data: deals,
				error
			});
		}).catch(() => {
			if (!cancel) setState({
				status: "error",
				data: [],
				error: "Couldn't open that store."
			});
		});
		return () => {
			cancel = true;
		};
	}, [
		postal,
		key,
		tick,
		day
	]);
	const deals = liveDeals(state.data);
	return {
		...state,
		data: deals,
		deals,
		retry
	};
}
function Shot({ name, image, large = false }) {
	const [bad, setBad] = (0, import_react.useState)(false);
	if (image && !bad) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: image,
		alt: "",
		loading: "lazy",
		onError: () => setBad(true),
		className: "h-full w-full object-cover"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex h-full w-full items-center justify-center overflow-hidden bg-paper px-1 text-center text-ink",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("font-display italic leading-tight", large ? "px-4 text-4xl text-balance" : "line-clamp-3 text-[10px] leading-none"),
			children: name
		})
	});
}
function AddButton({ deal }) {
	const on = useSavr((s) => s.items.some((item) => item.dealId === deal.id));
	const toggle = useSavr((s) => s.toggle);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-label": on ? `Remove ${deal.name} from list` : `Add ${deal.name} to list`,
		"aria-pressed": on,
		onClick: () => {
			toggle(deal);
			if (!on) toast("Added to list", { description: deal.name });
		},
		className: cn("grid size-11 shrink-0 place-items-center rounded-full", on ? "bg-accent text-accent-ink" : "bg-paper text-ink shadow-md"),
		children: on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
			className: "size-5",
			strokeWidth: 2.4
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-5" })
	});
}
function Chip({ active, children, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick,
		"aria-pressed": active,
		className: cn("h-11 shrink-0 rounded-full px-4 text-sm font-medium", active ? "bg-accent text-accent-ink" : "bg-surface-2 text-fg"),
		children
	});
}
function DealRow({ deal, onOpen, onPrice, note, hideStore = false }) {
	const unit = unitRead(deal);
	const shown = priceLabel(deal.price, unit);
	const canFlyer = Boolean(onPrice && deal.spot && deal.flyerId && !deal.online);
	const postal = useSavr((s) => s.postal);
	const phase = windowOf(deal.validFrom, deal.validTo);
	const timing = phase === "preview" ? `Opens ${opensPhrase(deal.validFrom, Date.now(), timeZoneForPostal(postal))}` : phase === "expired" ? "Ended" : "";
	const detail = hideStore ? [
		timing,
		unit.label,
		deal.online ? "Online" : ""
	].filter(Boolean).join(" · ") : [
		deal.merchant,
		timing,
		deal.online ? "Online" : "",
		unit.label
	].filter(Boolean).join(" · ");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onOpen(deal),
					className: "flex min-w-0 flex-1 items-center gap-3 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "size-16 shrink-0 overflow-hidden rounded-xl bg-paper",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shot, {
							name: deal.name,
							image: deal.image
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate font-medium",
								children: deal.name
							}),
							detail ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-sm text-muted",
								children: detail
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-1 flex items-center gap-2 text-xs font-medium",
								children: [deal.percent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-accent",
									children: [
										"−",
										deal.percent,
										"%"
									]
								}) : null, deal.story ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "truncate text-muted",
									children: deal.story
								}) : null]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "shrink-0 text-right",
					children: [canFlyer && onPrice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onPrice(deal),
						className: "font-display text-xl leading-none tabular-nums underline decoration-accent/70 underline-offset-4",
						children: shown
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "font-display text-xl leading-none tabular-nums",
						children: shown
					}), deal.regular && deal.price && deal.regular > deal.price ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 text-xs text-muted line-through tabular-nums",
						children: money(deal.regular)
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddButton, { deal })
			]
		}), note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "pt-2 text-sm text-muted",
			children: note
		}) : null]
	});
}
function DealDrawer({ dealId, postal, onClose, onOpen, onAsk, onFlyer }) {
	const deal = useSavr((s) => s.deals[dealId]);
	const items = useSavr((s) => s.items);
	const setQty = useSavr((s) => s.setQty);
	const remember = useSavr((s) => s.remember);
	const compare = useLiveSearch(postal, deal ? compareQuery(deal.name) : "");
	if (!deal) return null;
	const zone = timeZoneForPostal(postal);
	const opens = opensPhrase(deal.validFrom, Date.now(), zone);
	const line = items.find((item) => item.dealId === deal.id);
	const others = compare.deals.filter((row) => row.id !== deal.id).slice(0, 8);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "absolute inset-0 bg-ink/70",
			"aria-label": "Close details",
			onClick: onClose
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "deal-title",
			className: "absolute inset-x-0 top-12 bottom-0 overflow-y-auto rounded-t-3xl bg-surface md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky top-0 z-10 flex items-center justify-between bg-surface/95 px-4 py-3 backdrop-blur",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "truncate text-sm text-muted",
					children: [deal.merchant, deal.online ? " · Online" : ""]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					"aria-label": "Close",
					className: "grid size-11 place-items-center rounded-full bg-surface-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "px-4 pb-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-3xl bg-paper",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shot, {
							name: deal.name,
							image: deal.image,
							large: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-5 text-xs font-medium uppercase tracking-widest text-accent",
						children: [
							windowOf(deal.validFrom, deal.validTo) === "preview" ? "Preview" : deal.online ? "Online price" : "Flyer price",
							" ",
							"· ",
							formatPostal(postal)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "deal-title",
						className: "mt-1 font-display text-4xl leading-none",
						children: deal.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: [
							deal.pre,
							deal.post,
							whenRange(deal.validFrom, deal.validTo, zone)
						].filter(Boolean).join(" · ")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex items-end gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-5xl leading-none tabular-nums",
							children: priceLabel(deal.price, unitRead(deal))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "pb-1",
							children: [deal.regular && deal.price && deal.regular > deal.price ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted line-through tabular-nums",
								children: money(deal.regular)
							}) : null, deal.percent ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm font-medium text-accent",
								children: [
									"Save ",
									deal.percent,
									"%"
								]
							}) : null]
						})]
					}),
					windowOf(deal.validFrom, deal.validTo) === "preview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm",
						children: [
							"Not on sale yet. Wait and buy",
							" ",
							opens === "tomorrow" ? "tomorrow" : `on ${opens}`,
							"."
						]
					}) : null,
					deal.story ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm",
						children: deal.story
					}) : null,
					deal.spot && deal.flyerId && !deal.online && onFlyer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onFlyer(deal),
						className: "mt-4 h-12 w-full rounded-full bg-accent text-sm font-semibold text-accent-ink",
						children: "On the flyer"
					}) : null,
					line ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted",
							children: "Quantity"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Decrease quantity",
									disabled: line.qty <= 1,
									onClick: () => setQty(deal.id, line.qty - 1),
									className: "grid size-11 place-items-center rounded-full bg-surface-2 text-lg disabled:opacity-40",
									children: "−"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-8 text-center tabular-nums",
									children: line.qty
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									"aria-label": "Increase quantity",
									onClick: () => setQty(deal.id, line.qty + 1),
									className: "grid size-11 place-items-center rounded-full bg-surface-2 text-lg",
									children: "+"
								})
							]
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddButton, { deal }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: line ? "On your list" : "Add to your list"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onAsk(`Is ${deal.name} at ${deal.merchant}${deal.price != null ? ` for $${deal.price.toFixed(2)}` : ""} a good buy versus the other stores this week?`),
						className: "mt-4 h-12 w-full rounded-full border border-line text-sm font-medium",
						children: "Ask Grok if this is worth it"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-8 font-display text-2xl",
						children: "Other prices"
					}),
					compare.status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "Checking other stores…"
					}) : null,
					compare.status !== "loading" && others.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "No other matching price in this week's flyers."
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2",
						children: others.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-2 rounded-2xl px-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => {
										remember(row);
										onOpen(row.id);
									},
									className: cn("h-14 min-w-0 flex-1 text-left"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block truncate",
										children: [row.merchant, row.online ? " · Online" : ""]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block truncate text-xs text-muted",
										children: row.name
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-display text-xl tabular-nums",
									children: row.price != null ? money(row.price) : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddButton, { deal: row })
							]
						}, row.id))
					})
				]
			})]
		})]
	});
}
function tiled(flyer) {
	return Boolean(flyer.path && flyer.width > 0 && flyer.height > 0 && flyer.resolutions.length);
}
function FlyerStage({ flyer, focus }) {
	if (!tiled(flyer)) {
		const src = flyer.spread || flyer.image;
		return src ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PictureZoom, {
			src,
			label: flyer.merchant
		}) : null;
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TileZoom, {
		flyer,
		focus
	}, flyer.id);
}
function TileZoom({ flyer, focus }) {
	const stageRef = (0, import_react.useRef)(null);
	const camRef = (0, import_react.useRef)({
		x: 0,
		y: 0,
		z: 1
	});
	const [cam, setCam] = (0, import_react.useState)({
		x: 0,
		y: 0,
		z: 1
	});
	const [box, setBox] = (0, import_react.useState)({
		w: 0,
		h: 0
	});
	const pointers = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const drag = (0, import_react.useRef)(null);
	function limits(sw, sh) {
		const minZ = Math.min(sw / flyer.width, sh / flyer.height);
		return {
			minZ: Math.max(minZ, .01),
			maxZ: 4
		};
	}
	function clamp(x, y, z, sw = box.w, sh = box.h) {
		if (!sw || !sh) return {
			x,
			y,
			z
		};
		const { minZ, maxZ } = limits(sw, sh);
		const zz = Math.min(maxZ, Math.max(minZ, z));
		const viewW = sw / zz;
		const viewH = sh / zz;
		return {
			x: viewW >= flyer.width ? (flyer.width - viewW) / 2 : Math.min(flyer.width - viewW, Math.max(0, x)),
			y: viewH >= flyer.height ? (flyer.height - viewH) / 2 : Math.min(flyer.height - viewH, Math.max(0, y)),
			z: zz
		};
	}
	function commit(next) {
		camRef.current = next;
		setCam(next);
	}
	(0, import_react.useEffect)(() => {
		const el = stageRef.current;
		if (!el) return;
		let fitted = false;
		const measure = () => {
			const w = el.clientWidth;
			const h = el.clientHeight;
			setBox({
				w,
				h
			});
			if (!w || !h || fitted) return;
			fitted = true;
			if (focus && focus.w > 8 && focus.h > 8) {
				const z = Math.min(w / focus.w, h / focus.h) * .72;
				const cx = focus.x + focus.w / 2;
				const cy = focus.y + focus.h / 2;
				commit(clamp(cx - w / z / 2, cy - h / z / 2, z, w, h));
				return;
			}
			commit(clamp(0, 0, h / flyer.height, w, h));
		};
		measure();
		const watch = new ResizeObserver(measure);
		watch.observe(el);
		return () => watch.disconnect();
	}, [
		flyer.id,
		flyer.width,
		flyer.height,
		focus?.x,
		focus?.y,
		focus?.w,
		focus?.h
	]);
	(0, import_react.useEffect)(() => {
		const el = stageRef.current;
		if (!el) return;
		const onWheel = (event) => {
			event.preventDefault();
			const rect = el.getBoundingClientRect();
			const current = camRef.current;
			const fx = current.x + (event.clientX - rect.left) / current.z;
			const fy = current.y + (event.clientY - rect.top) / current.z;
			const z = current.z * (event.deltaY < 0 ? 1.12 : 1 / 1.12);
			commit(clamp(fx - (event.clientX - rect.left) / z, fy - (event.clientY - rect.top) / z, z, rect.width, rect.height));
		};
		el.addEventListener("wheel", onWheel, { passive: false });
		return () => el.removeEventListener("wheel", onWheel);
	}, [
		box.w,
		box.h,
		flyer.width,
		flyer.height
	]);
	function levelFor(z) {
		const want = 1 / (z * Math.min(3, Math.max(1, window.devicePixelRatio || 1)));
		let chosen = flyer.resolutions.length - 1;
		for (let index = 0; index < flyer.resolutions.length; index += 1) if (flyer.resolutions[index] <= want * 1.15) {
			chosen = index;
			break;
		}
		return chosen;
	}
	const level = box.w && cam.z ? levelFor(cam.z) : 0;
	const tileWorld = 256 * (flyer.resolutions[level] || 1);
	const tiles = [];
	if (box.w && tileWorld > 0 && cam.z > 0) {
		const viewLeft = cam.x;
		const viewTop = cam.y;
		const viewRight = cam.x + box.w / cam.z;
		const viewBottom = cam.y + box.h / cam.z;
		const maxX = Math.ceil(flyer.width / tileWorld);
		const maxY = Math.ceil(flyer.height / tileWorld) + 1;
		for (let y = 0; y <= maxY; y += 1) {
			const top = flyer.height - (y + 1) * tileWorld;
			const bottom = top + tileWorld;
			if (bottom <= 0 || top >= flyer.height) continue;
			if (bottom < viewTop || top > viewBottom) continue;
			for (let x = 0; x <= maxX; x += 1) {
				const left = x * tileWorld;
				if (left >= flyer.width) continue;
				if (left + tileWorld < viewLeft || left > viewRight) continue;
				tiles.push({
					x,
					y,
					left,
					top
				});
			}
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: stageRef,
		className: "relative h-[26rem] overflow-hidden rounded-2xl bg-paper",
		style: { touchAction: "none" },
		role: "img",
		"aria-label": `${flyer.merchant} weekly flyer. Pinch to zoom, drag to move.`,
		onPointerDown: (event) => {
			stageRef.current?.setPointerCapture(event.pointerId);
			pointers.current.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY
			});
			const pts = [...pointers.current.values()];
			const current = camRef.current;
			if (pts.length >= 2) drag.current = {
				px: (pts[0].x + pts[1].x) / 2,
				py: (pts[0].y + pts[1].y) / 2,
				cx: current.x,
				cy: current.y,
				z: current.z,
				dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1
			};
			else drag.current = {
				px: event.clientX,
				py: event.clientY,
				cx: current.x,
				cy: current.y,
				z: current.z,
				dist: 0
			};
		},
		onPointerMove: (event) => {
			if (!pointers.current.has(event.pointerId) || !drag.current || !stageRef.current) return;
			pointers.current.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY
			});
			const pts = [...pointers.current.values()];
			const start = drag.current;
			const rect = stageRef.current.getBoundingClientRect();
			if (pts.length >= 2 && start.dist) {
				const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
				const mx = (pts[0].x + pts[1].x) / 2 - rect.left;
				const my = (pts[0].y + pts[1].y) / 2 - rect.top;
				const fx = start.cx + (start.px - rect.left) / start.z;
				const fy = start.cy + (start.py - rect.top) / start.z;
				const z = start.z * (dist / start.dist);
				commit(clamp(fx - mx / z, fy - my / z, z, rect.width, rect.height));
				return;
			}
			const dx = event.clientX - start.px;
			const dy = event.clientY - start.py;
			commit(clamp(start.cx - dx / start.z, start.cy - dy / start.z, start.z, rect.width, rect.height));
		},
		onPointerUp: (event) => {
			pointers.current.delete(event.pointerId);
			const pts = [...pointers.current.values()];
			const current = camRef.current;
			if (pts.length === 1) drag.current = {
				px: pts[0].x,
				py: pts[0].y,
				cx: current.x,
				cy: current.y,
				z: current.z,
				dist: 0
			};
			else drag.current = null;
		},
		onPointerCancel: (event) => {
			pointers.current.delete(event.pointerId);
			drag.current = null;
		},
		children: tiles.map((tile) => {
			const clipL = Math.max(tile.left, 0);
			const clipT = Math.max(tile.top, 0);
			const clipR = Math.min(tile.left + tileWorld, flyer.width);
			const clipB = Math.min(tile.top + tileWorld, flyer.height);
			if (clipR <= clipL || clipB <= clipT) return null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute overflow-hidden",
				style: {
					left: (clipL - cam.x) * cam.z,
					top: (clipT - cam.y) * cam.z,
					width: (clipR - clipL) * cam.z,
					height: (clipB - clipT) * cam.z
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: `https://f.wishabi.net/${flyer.path}${level}_${tile.x}_${tile.y}.jpg`,
					alt: "",
					draggable: false,
					className: "absolute max-w-none select-none",
					style: {
						left: (tile.left - clipL) * cam.z,
						top: (tile.top - clipT) * cam.z,
						width: tileWorld * cam.z,
						height: tileWorld * cam.z
					},
					onError: (event) => {
						event.currentTarget.style.visibility = "hidden";
					}
				})
			}, `${level}:${tile.x}:${tile.y}`);
		})
	});
}
function PictureZoom({ src, label }) {
	const [scale, setScale] = (0, import_react.useState)(1);
	const [pos, setPos] = (0, import_react.useState)({
		x: 0,
		y: 0
	});
	const pointers = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const drag = (0, import_react.useRef)(null);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "relative flex h-[26rem] items-center justify-center overflow-hidden rounded-2xl bg-paper",
		style: { touchAction: "none" },
		role: "img",
		"aria-label": `${label} weekly flyer. Pinch to zoom, drag to move.`,
		onPointerDown: (event) => {
			pointers.current.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY
			});
			const pts = [...pointers.current.values()];
			drag.current = pts.length >= 2 ? {
				px: (pts[0].x + pts[1].x) / 2,
				py: (pts[0].y + pts[1].y) / 2,
				x: pos.x,
				y: pos.y,
				scale,
				dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1
			} : {
				px: event.clientX,
				py: event.clientY,
				x: pos.x,
				y: pos.y,
				scale,
				dist: 0
			};
		},
		onPointerMove: (event) => {
			if (!pointers.current.has(event.pointerId) || !drag.current) return;
			pointers.current.set(event.pointerId, {
				x: event.clientX,
				y: event.clientY
			});
			const pts = [...pointers.current.values()];
			const start = drag.current;
			if (pts.length >= 2 && start.dist) {
				const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
				setScale(Math.min(4, Math.max(1, start.scale * (dist / start.dist))));
				return;
			}
			setPos({
				x: start.x + event.clientX - start.px,
				y: start.y + event.clientY - start.py
			});
		},
		onPointerUp: (event) => {
			pointers.current.delete(event.pointerId);
			drag.current = null;
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src,
			alt: "",
			draggable: false,
			className: "max-h-full max-w-full select-none",
			style: { transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})` }
		})
	});
}
function FlyerPeek({ deal, postal, onClose, onOpenDeal }) {
	const live = useLiveFlyers(postal);
	const flyer = live.flyers.find((item) => item.id === deal.flyerId) ?? null;
	(0, import_react.useEffect)(() => {
		document.body.dataset.flyer = "1";
		document.body.style.overflow = "hidden";
		const onKey = (event) => {
			if (event.key === "Escape") onClose();
		};
		window.addEventListener("keydown", onKey);
		return () => {
			delete document.body.dataset.flyer;
			if (!document.body.dataset.sheet && !document.body.dataset.store) document.body.style.overflow = "";
			window.removeEventListener("keydown", onKey);
		};
	}, [onClose]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[60] overflow-y-auto bg-bg md:left-60",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "sticky top-0 z-10 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "h-11 rounded-full bg-surface-2 px-4 text-sm font-medium",
					children: "Back"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "truncate font-display text-2xl leading-none",
						children: deal.merchant
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "truncate text-sm text-muted",
						children: deal.name
					})]
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-4",
			children: [flyer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyerStage, {
				flyer,
				focus: deal.spot
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "py-10 text-sm text-muted",
				children: live.status === "loading" ? "Opening the flyer…" : "That flyer isn't in this week's set."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-3xl tabular-nums",
					children: priceLabel(deal.price, unitRead(deal))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => onOpenDeal(deal),
					className: "h-12 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink",
					children: "Price details"
				})]
			})]
		})]
	});
}
var cache = /* @__PURE__ */ new Map();
function useStoreNote(postal, merchant, deals, preview, enabled) {
	const ids = deals.slice(0, 8).map((deal) => deal.id).join(",");
	const key = `${postal}|${merchant}|${preview ? "p" : "c"}|${ids}`;
	const [text, setText] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("idle");
	(0, import_react.useEffect)(() => {
		if (!enabled || !ids) {
			setText("");
			setStatus("idle");
			return;
		}
		const hit = cache.get(key);
		if (hit) {
			setText(hit);
			setStatus("ready");
			return;
		}
		let cancel = false;
		setStatus("loading");
		setText("");
		summarizeStore({ data: {
			postal,
			merchant,
			preview,
			deals: deals.slice(0, 8).map((deal) => ({
				name: deal.name,
				price: deal.price,
				regular: deal.regular,
				percent: deal.percent,
				story: deal.story,
				validFrom: deal.validFrom,
				validTo: deal.validTo
			}))
		} }).then((result) => {
			if (cancel) return;
			if (result.ok && result.summary) {
				cache.set(key, result.summary);
				setText(result.summary);
				setStatus("ready");
				return;
			}
			setStatus("idle");
		}).catch(() => {
			if (!cancel) setStatus("idle");
		});
		return () => {
			cancel = true;
		};
	}, [
		key,
		enabled,
		ids,
		postal,
		merchant,
		preview,
		deals
	]);
	return {
		text,
		status
	};
}
function FlyersView({ postal, placeName, locating, fromGps, onOpenPlace, onSearch, onOpenDeal }) {
	const live = useLiveFlyers(postal);
	const zone = timeZoneForPostal(postal);
	const favorites = useSavr((s) => s.favorites ?? []);
	const toggleFavorite = useSavr((s) => s.toggleFavorite);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [storeQuery, setStoreQuery] = (0, import_react.useState)("");
	const [phase, setPhase] = (0, import_react.useState)("current");
	const [openKey, setOpenKey] = (0, import_react.useState)(null);
	const phased = (0, import_react.useMemo)(() => live.flyers.filter((flyer) => windowOf(flyer.validFrom, flyer.validTo) === phase), [live.flyers, phase]);
	const stores = (0, import_react.useMemo)(() => groupStores(phased), [phased]);
	const visible = (0, import_react.useMemo)(() => {
		const needle = storeQuery.trim().toLowerCase();
		return [...needle ? stores.filter((store) => store.merchant.toLowerCase().includes(needle) || store.flyers.some((flyer) => flyer.name.toLowerCase().includes(needle))) : stores].sort((a, b) => {
			return (favorites.includes(a.key) ? 0 : 1) - (favorites.includes(b.key) ? 0 : 1) || a.merchant.localeCompare(b.merchant);
		});
	}, [
		stores,
		storeQuery,
		favorites
	]);
	const favouriteStores = visible.filter((store) => favorites.includes(store.key));
	const otherStores = visible.filter((store) => !favorites.includes(store.key));
	const lanes = (0, import_react.useMemo)(() => groupLanes(otherStores), [otherStores]);
	const openStore = stores.find((store) => store.key === openKey) ?? null;
	const counts = (0, import_react.useMemo)(() => {
		const current = /* @__PURE__ */ new Set();
		const preview = /* @__PURE__ */ new Set();
		for (const flyer of live.flyers) {
			const key = merchantKey(flyer.merchant);
			const status = windowOf(flyer.validFrom, flyer.validTo);
			if (status === "current") current.add(key);
			if (status === "preview") preview.add(key);
		}
		return {
			current: current.size,
			preview: preview.size
		};
	}, [live.flyers]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pt-5 md:pt-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium uppercase tracking-widest text-accent",
				children: "Live flyers"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "font-display text-5xl italic leading-none md:text-4xl md:not-italic",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "md:hidden",
						children: "Savr"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "hidden md:inline",
						children: "Weekly flyers"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-right text-sm text-muted",
					children: formatPostal(postal)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onOpenPlace,
				className: "mt-4 flex h-11 items-center gap-2 rounded-full bg-surface-2 px-4 text-left text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium",
					children: placeName
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-muted",
					children: locating ? "checking" : formatPostal(postal)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: fromGps ? "Matched from your location. Tap to change." : `Live flyers for ${formatPostal(postal)}. Tap if this isn't your area.`
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex gap-2",
				onSubmit: (event) => {
					event.preventDefault();
					const next = draft.trim();
					if (next.length < 2) return;
					onSearch(next);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Search every flyer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: draft,
						onChange: (event) => setDraft(event.target.value),
						placeholder: "Search torque wrench, milk, chicken…",
						className: "h-12 w-full rounded-full bg-surface-2 px-4 text-base outline-none focus:ring-2 focus:ring-accent"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "h-12 shrink-0 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink",
					children: "Search"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "tablist",
				"aria-label": "Flyer timing",
				className: "mt-5 grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhaseTab, {
					active: phase === "current",
					label: "Current",
					count: counts.current,
					onClick: () => setPhase("current")
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhaseTab, {
					active: phase === "preview",
					label: "Preview",
					count: counts.preview,
					onClick: () => setPhase("preview")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: phase === "current" ? "On sale now. The list refreshes through the day and drops anything past its end date." : "Published already, but the sale has not started. Grok will tell you to wait."
			}),
			live.status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4",
				children: Array.from({ length: 8 }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-72 animate-pulse rounded-2xl bg-surface-2" }, index))
			}) : null,
			live.status === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl",
						children: "Flyers didn't load"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: live.error
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: live.retry,
						className: "mt-4 h-11 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink",
						children: "Try again"
					})
				]
			}) : null,
			live.status === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mt-5 block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "sr-only",
						children: "Find a store"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: storeQuery,
						onChange: (event) => setStoreQuery(event.target.value),
						placeholder: "Find a store",
						className: "h-12 w-full rounded-full bg-surface-2 px-4 text-base outline-none focus:ring-2 focus:ring-accent"
					})]
				}),
				visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl",
						children: storeQuery.trim() ? "No store matches" : phase === "preview" ? "Nothing opening soon" : "No current flyers"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: storeQuery.trim() ? `Nothing named “${storeQuery.trim()}” in ${phase === "preview" ? "preview" : "this week's"} flyers.` : phase === "preview" ? "Next week's circulars land here the day before they start. Expired flyers are already gone." : "Every flyer for this postal code has ended. Check Preview, or try again in a bit."
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [favouriteStores.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium uppercase tracking-widest text-muted",
						children: "Favourites"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4",
						children: favouriteStores.map((store) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoreCard, {
							store,
							phase,
							zone,
							favorite: true,
							onOpen: () => setOpenKey(store.key),
							onToggle: () => toggleFavorite(store.merchant)
						}, store.key))
					})]
				}) : null, lanes.map((lane) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-medium uppercase tracking-widest text-muted",
						children: lane.lane
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4",
						children: lane.stores.map((store) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoreCard, {
							store,
							phase,
							zone,
							favorite: false,
							onOpen: () => setOpenKey(store.key),
							onToggle: () => toggleFavorite(store.merchant)
						}, store.key))
					})]
				}, lane.lane))] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-8 text-sm text-muted",
					children: [
						"Prices are published flyer prices for ",
						formatPostal(postal),
						", not a checkout."
					]
				})
			] }) : null,
			openStore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StorePage, {
				postal,
				store: openStore,
				phase,
				favorite: favorites.includes(openStore.key),
				onToggleFavorite: () => toggleFavorite(openStore.merchant),
				onClose: () => setOpenKey(null),
				onOpenDeal
			}) : null
		]
	});
}
function PhaseTab({ active, label, count, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		role: "tab",
		"aria-selected": active,
		onClick,
		className: cn("flex h-12 items-center justify-center gap-2 rounded-full text-sm font-medium", active ? "bg-accent text-accent-ink" : "bg-surface-2 text-fg"),
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("tabular-nums", active ? "text-accent-ink/70" : "text-muted"),
			children: count
		})]
	});
}
function groupStores(flyers) {
	const map = /* @__PURE__ */ new Map();
	for (const flyer of flyers) {
		const key = merchantKey(flyer.merchant);
		const hit = map.get(key);
		if (hit) hit.flyers.push(flyer);
		else map.set(key, {
			key,
			merchant: flyer.merchant.trim(),
			category: flyer.category || "Other",
			flyers: [flyer]
		});
	}
	return [...map.values()];
}
function groupLanes(stores) {
	const lanes = /* @__PURE__ */ new Map();
	for (const store of stores) {
		const lane = store.category || "Other";
		const list = lanes.get(lane);
		if (list) list.push(store);
		else lanes.set(lane, [store]);
	}
	return [...lanes.entries()].sort((a, b) => {
		const ai = LANE_ORDER.indexOf(a[0]);
		const bi = LANE_ORDER.indexOf(b[0]);
		return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi) || a[0].localeCompare(b[0]);
	}).map(([lane, rows]) => ({
		lane,
		stores: rows
	}));
}
function cardMeta(store, phase, zone) {
	const flyer = [...store.flyers].sort((a, b) => Date.parse(a.validFrom) - Date.parse(b.validFrom))[0];
	if (!flyer) return "";
	if (phase === "preview") {
		const opens = `Opens ${opensPhrase(flyer.validFrom, Date.now(), zone)}`;
		return store.flyers.length > 1 ? `${opens} · ${store.flyers.length} flyers` : opens;
	}
	const range = whenRange(flyer.validFrom, flyer.validTo, zone);
	return store.flyers.length > 1 ? `${store.flyers.length} flyers · ${range}` : range || flyer.name;
}
function StoreCard({ store, phase, zone, favorite, onOpen, onToggle }) {
	const [bad, setBad] = (0, import_react.useState)(false);
	const image = store.flyers.find((flyer) => flyer.image)?.image ?? "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative overflow-hidden rounded-2xl bg-paper text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: onOpen,
			className: "block w-full text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "relative block aspect-[3/4] bg-paper",
				children: image && !bad ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: image,
					alt: "",
					loading: "lazy",
					onError: () => setBad(true),
					className: "h-full w-full object-cover object-top"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex h-full items-end p-3 font-display text-3xl italic leading-none",
					children: store.merchant
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "block p-3 pr-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block truncate font-display text-xl leading-none",
					children: store.merchant
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-1 block truncate text-sm text-ink/60",
					children: cardMeta(store, phase, zone)
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-pressed": favorite,
			"aria-label": favorite ? `Unfavourite ${store.merchant}` : `Favourite ${store.merchant}`,
			onClick: onToggle,
			className: "absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-bg/85 text-fg",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn("size-5", favorite && "fill-accent text-accent") })
		})]
	});
}
function StorePage({ postal, store, phase, favorite, onToggleFavorite, onClose, onOpenDeal }) {
	const live = useFlyerBundle(postal, store.flyers);
	const zone = timeZoneForPostal(postal);
	const best = (0, import_react.useMemo)(() => topOffers(live.deals, 10), [live.deals]);
	const [flyer, setFlyer] = (0, import_react.useState)(null);
	const [shownId, setShownId] = (0, import_react.useState)(store.flyers[0]?.id ?? "");
	const shown = store.flyers.find((item) => item.id === shownId) ?? store.flyers[0];
	const note = useStoreNote(postal, store.merchant, best, phase === "preview", live.status === "ready" && best.length > 0);
	const starts = [...store.flyers].sort((a, b) => Date.parse(a.validFrom) - Date.parse(b.validFrom))[0];
	const fresh = shown ? flyerFreshness(shown.validFrom, shown.validTo, Date.now(), zone) : null;
	const onSale = shown ? windowOf(shown.validFrom, shown.validTo) === "current" : false;
	const period = shown && onSale ? `${whenRange(shown.validFrom, shown.validTo, zone)}${fresh?.tone === "new" ? " · New" : fresh?.tone === "ending" ? ` · ${fresh.left === 0 ? "Ends today" : fresh.left === 1 ? "Ends tomorrow" : "Ends in 2 days"}` : ""}` : shown && windowOf(shown.validFrom, shown.validTo) === "preview" ? `Opens ${opensPhrase(shown.validFrom, Date.now(), zone)}` : "";
	(0, import_react.useEffect)(() => {
		document.body.dataset.store = "1";
		document.body.style.overflow = "hidden";
		return () => {
			delete document.body.dataset.store;
			if (!document.body.dataset.sheet && !document.body.dataset.flyer) document.body.style.overflow = "";
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const onKey = (event) => {
			if (event.key !== "Escape" || document.body.dataset.sheet) return;
			if (flyer) setFlyer(null);
			else onClose();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [flyer, onClose]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 overflow-y-auto bg-bg md:left-60",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sticky top-0 z-10 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: onClose,
							className: "h-11 rounded-full bg-surface-2 px-4 text-sm font-medium",
							children: "Back"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "truncate font-display text-2xl leading-none",
								children: store.merchant
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: cn("truncate text-sm", onSale && fresh?.tone === "new" && "font-medium text-emerald-400", onSale && fresh?.tone === "ending" && "font-medium text-red-400", (!onSale || fresh?.tone === "steady") && "text-muted"),
								children: [
									period || (phase === "preview" && starts ? `Opens ${opensPhrase(starts.validFrom, Date.now(), zone)}` : "On sale now"),
									" · ",
									formatPostal(postal)
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-pressed": favorite,
							"aria-label": favorite ? `Unfavourite ${store.merchant}` : `Favourite ${store.merchant}`,
							onClick: onToggleFavorite,
							className: "grid size-11 place-items-center rounded-full bg-surface-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: cn("size-5", favorite && "fill-accent text-accent") })
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-3xl px-4 pb-28",
				children: [
					phase === "preview" && starts ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm",
						children: [
							"Not on sale yet. Wait and buy",
							" ",
							opensPhrase(starts.validFrom, Date.now(), zone) === "tomorrow" ? "tomorrow" : `on ${opensPhrase(starts.validFrom, Date.now(), zone)}`,
							"."
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-6 font-display text-2xl",
						children: "Flyer"
					}),
					store.flyers.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex gap-2 overflow-x-auto",
						children: store.flyers.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setShownId(item.id),
							className: cn("h-11 shrink-0 rounded-full px-4 text-sm font-medium", item.id === shown?.id ? "bg-accent font-semibold text-accent-ink" : "bg-surface-2"),
							children: item.name || "Weekly flyer"
						}, item.id))
					}) : null,
					shown ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyerStage, { flyer: shown }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4 flex justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setFlyer(shown),
								className: "h-12 min-w-44 rounded-full bg-accent px-8 text-base font-semibold text-accent-ink",
								children: "All prices"
							})
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-8 font-display text-2xl",
						children: "Top deals"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: "Ranked from the printed price and a real cut. Items with no price or no offer stay off this list."
					}),
					live.status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-6 text-sm text-muted",
						children: "Checking this store's prices…"
					}) : null,
					live.status === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "py-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: live.error
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: live.retry,
							className: "mt-4 h-11 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink",
							children: "Try again"
						})]
					}) : null,
					live.status === "ready" && best.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-6 text-sm text-muted",
						children: "This flyer doesn't publish a clear discount on priced items. Open the full flyer to browse every price."
					}) : null,
					live.status === "ready" && best.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "divide-y divide-line",
						children: best.map((deal) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealRow, {
							deal,
							onOpen: onOpenDeal,
							hideStore: true
						}, deal.id))
					}) : null,
					note.status === "loading" || note.text ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 rounded-2xl bg-surface px-4 py-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-widest text-accent",
							children: "Grok"
						}), note.text ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm leading-relaxed",
							children: note.text
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-muted",
							children: "Reading what is worth buying here this week…"
						})]
					}) : null
				]
			}),
			flyer ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyerOverlay, {
				postal,
				flyer,
				onClose: () => setFlyer(null),
				onOpenDeal
			}) : null
		]
	});
}
function FlyerOverlay({ postal, flyer, onClose, onOpenDeal }) {
	const live = useFlyerDeals(postal, flyer);
	const [q, setQ] = (0, import_react.useState)("");
	const zone = timeZoneForPostal(postal);
	const preview = windowOf(flyer.validFrom, flyer.validTo) === "preview";
	(0, import_react.useEffect)(() => {
		document.body.dataset.flyer = "1";
		document.body.style.overflow = "hidden";
		const onKey = (event) => {
			if (event.key !== "Escape" || document.body.dataset.sheet) return;
			onClose();
		};
		window.addEventListener("keydown", onKey);
		return () => {
			delete document.body.dataset.flyer;
			if (!document.body.dataset.sheet && !document.body.dataset.store) document.body.style.overflow = "";
			window.removeEventListener("keydown", onKey);
		};
	}, [onClose]);
	const rows = (0, import_react.useMemo)(() => {
		const needle = q.trim().toLowerCase();
		return [...needle ? live.deals.filter((deal) => deal.name.toLowerCase().includes(needle)) : live.deals].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9) || a.name.localeCompare(b.name));
	}, [live.deals, q]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50 overflow-y-auto bg-bg md:left-60",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "sticky top-0 z-10 border-b border-line bg-bg/95 px-4 py-3 backdrop-blur",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: onClose,
					className: "h-11 rounded-full bg-surface-2 px-4 text-sm font-medium",
					children: "Back"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "truncate font-display text-2xl leading-none",
						children: flyer.merchant
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "truncate text-sm text-muted",
						children: [
							preview ? `Opens ${opensPhrase(flyer.validFrom, Date.now(), zone)} · ` : "",
							whenRange(flyer.validFrom, flyer.validTo, zone),
							" · ",
							formatPostal(postal)
						]
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				value: q,
				onChange: (event) => setQ(event.target.value),
				placeholder: "Find something in this flyer",
				"aria-label": "Find something in this flyer",
				className: "mt-3 h-11 w-full rounded-full bg-surface-2 px-4 text-base outline-none focus:ring-2 focus:ring-accent"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 pb-28",
			children: [
				preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 rounded-2xl bg-surface-2 px-4 py-3 text-sm",
					children: [
						"Preview only. Wait and buy",
						" ",
						opensPhrase(flyer.validFrom, Date.now(), zone) === "tomorrow" ? "tomorrow" : `on ${opensPhrase(flyer.validFrom, Date.now(), zone)}`,
						"."
					]
				}) : null,
				live.status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-8 text-sm text-muted",
					children: "Opening the flyer…"
				}) : null,
				live.status === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "py-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: live.error
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: live.retry,
						className: "mt-4 h-11 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink",
						children: "Try again"
					})]
				}) : null,
				live.status === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "pt-4 text-sm text-muted",
					children: [rows.length, " prices"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "divide-y divide-line",
					children: rows.map((deal) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealRow, {
						deal,
						onOpen: onOpenDeal,
						hideStore: true
					}, deal.id))
				})] }) : null
			]
		})]
	});
}
var PROMPTS = [
	{
		label: "Cheapest chicken",
		text: "Where is chicken breast cheapest this week? Compare the other stores and say whether the discount is deep enough to make a trip."
	},
	{
		label: "Four dinners under $60",
		text: "Plan four simple dinners for two adults using only this week's flyer deals. Keep the ingredient total under $60. Name the store and price for each item you pick."
	},
	{
		label: "Breakfast for the week",
		text: "Build a one-week breakfast basket for two from the best prices. Use eggs or yogurt, fruit, and bread only if the prices are actually good."
	},
	{
		label: "Skip the hype",
		text: "Which deals are worth rushing for, and which look exciting but are only average once every store is compared?"
	}
];
var SPLIT_PROMPT = "Split my shopping list across stores so I spend the least without visiting more than three stores. Mention anything that is not worth a second stop. If the list is empty, say so.";
function GrokView({ asker, onOpenDeal, onOpenFlyer }) {
	const messages = useSavr((s) => s.messages);
	const clearMessages = useSavr((s) => s.clearMessages);
	const count = useSavr((s) => s.items.length);
	const [draft, setDraft] = (0, import_react.useState)("");
	const endRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		endRef.current?.scrollIntoView({ block: "end" });
	}, [messages.length, asker.pending]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pt-5 md:pt-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-medium uppercase tracking-widest text-accent",
					children: "Grok"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-1 font-display text-4xl leading-none",
					children: "Shopper"
				})] }), messages.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: clearMessages,
					className: "h-11 text-sm text-muted",
					children: "Clear"
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-xl text-sm text-muted",
				children: "Ask what to cook or which store is actually cheapest. Grok only quotes live flyer prices. If a deal is still a preview, it will tell you to wait and buy when it starts."
			}),
			messages.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 flex flex-col gap-2",
				children: [PROMPTS.map((prompt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: asker.pending,
					onClick: () => void asker.ask(prompt.text),
					className: "min-h-11 rounded-2xl bg-surface px-4 py-3 text-left text-sm disabled:opacity-50",
					children: prompt.label
				}, prompt.label)), count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					disabled: asker.pending,
					onClick: () => void asker.ask(SPLIT_PROMPT),
					className: "min-h-11 rounded-2xl bg-surface px-4 py-3 text-left text-sm disabled:opacity-50",
					children: "Split my list"
				}) : null]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-col gap-5",
				children: [
					messages.map((message) => message.role === "user" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "ml-auto max-w-xs rounded-2xl bg-surface-2 px-4 py-3 text-sm",
						children: message.text
					}, message.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-medium uppercase tracking-widest text-accent",
							children: "Grok"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 whitespace-pre-wrap text-sm leading-relaxed",
							children: message.text
						}),
						message.table && message.picks.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PriceTable, {
							picks: message.picks,
							onOpen: onOpenFlyer
						}) : null,
						message.picks.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 divide-y divide-line",
							children: message.picks.map((pick) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealRow, {
								deal: pick.deal,
								onOpen: onOpenDeal,
								onPrice: onOpenFlyer,
								note: pick.note || void 0
							}, pick.id))
						}) : null
					] }, message.id)),
					asker.pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Checking this week's live flyers…"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { ref: endRef })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
				className: "composer fixed inset-x-0 z-30 border-t border-line bg-bg px-4 py-3 md:left-60",
				onSubmit: (event) => {
					event.preventDefault();
					const text = draft;
					setDraft("");
					asker.ask(text);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-3xl items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "sr-only",
							children: "Ask about this week’s flyers"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "grok-ask",
							value: draft,
							onChange: (event) => setDraft(event.target.value),
							placeholder: "Ask about this week’s prices",
							maxLength: 400,
							className: "h-12 w-full rounded-full bg-surface-2 px-4 text-base outline-none focus:ring-2 focus:ring-accent"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						"aria-label": "Ask Grok",
						disabled: asker.pending || draft.trim().length < 2,
						className: "grid size-12 shrink-0 place-items-center rounded-full bg-accent text-accent-ink disabled:opacity-40",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-5" })
					})]
				})
			})
		]
	});
}
function PriceTable({ picks, onOpen }) {
	const rows = [...picks].sort((a, b) => compareKey(a.deal) - compareKey(b.deal));
	const weighed = rows.some((pick) => {
		const unit = unitRead(pick.deal);
		return pick.deal.price != null && perPound(pick.deal.price, unit.basis) != null && unit.basis !== "lb";
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 overflow-hidden rounded-2xl border border-line",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "bg-surface-2 px-3 py-2 text-xs font-medium uppercase tracking-widest text-muted",
				children: "Cheapest first"
			}),
			weighed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "border-t border-line px-3 py-2 text-xs text-muted",
				children: "Weight prices are lined up per pound."
			}) : null,
			rows.map((pick, index) => {
				const unit = unitRead(pick.deal);
				const per = pick.deal.price == null || unit.basis === "lb" ? null : perPound(pick.deal.price, unit.basis);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => onOpen(pick.deal),
					className: "flex min-h-11 w-full items-center gap-3 border-t border-line px-3 py-3 text-left",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-5 text-sm text-muted tabular-nums",
							children: index + 1
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 flex-1 truncate text-sm",
							children: pick.deal.merchant
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "shrink-0 text-right",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-display text-lg leading-none tabular-nums",
								children: priceLabel(pick.deal.price, unit)
							}), per != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-1 block text-xs text-muted tabular-nums",
								children: [
									"$",
									per.toFixed(2),
									"/lb"
								]
							}) : null]
						})
					]
				}, pick.id);
			})
		]
	});
}
function useDebounced(value, ms) {
	const [next, setNext] = (0, import_react.useState)(value);
	(0, import_react.useEffect)(() => {
		const timer = window.setTimeout(() => setNext(value), ms);
		return () => window.clearTimeout(timer);
	}, [value, ms]);
	return next;
}
function ItemsView({ postal, query, setQuery, onOpenDeal, onAsk }) {
	const live = useLiveSearch(postal, useDebounced(query, 350));
	const [merchant, setMerchant] = (0, import_react.useState)("all");
	const [sort, setSort] = (0, import_react.useState)("price");
	const merchants = (0, import_react.useMemo)(() => {
		return [...new Set(live.deals.map((deal) => deal.merchant))].sort();
	}, [live.deals]);
	const rows = (0, import_react.useMemo)(() => {
		return [...live.deals.filter((deal) => merchant === "all" || deal.merchant === merchant)].sort((a, b) => {
			if (sort === "name") return a.name.localeCompare(b.name) || (a.price ?? 1e9) - (b.price ?? 1e9);
			if (sort === "save") return (b.percent ?? 0) - (a.percent ?? 0) || (a.price ?? 1e9) - (b.price ?? 1e9);
			if (a.online !== b.online) return a.online ? 1 : -1;
			return (a.price ?? 1e9) - (b.price ?? 1e9);
		});
	}, [
		live.deals,
		merchant,
		sort
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pt-5 md:pt-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl leading-none",
				children: "Search"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-sm text-muted",
				children: [
					"Live prices in every flyer near ",
					formatPostal(postal),
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "mt-4 block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "sr-only",
					children: "Search flyers"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					id: "flyer-search",
					value: query,
					onChange: (event) => {
						setMerchant("all");
						setQuery(event.target.value);
					},
					placeholder: "Search torque wrench, milk, chicken…",
					className: "h-12 w-full rounded-full bg-surface-2 px-4 text-base outline-none focus:ring-2 focus:ring-accent"
				})]
			}),
			merchants.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "scroller -mx-4 mt-3 flex gap-2 overflow-x-auto px-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
					active: merchant === "all",
					onClick: () => setMerchant("all"),
					children: "All stores"
				}), merchants.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
					active: merchant === name,
					onClick: () => setMerchant(name),
					children: name
				}, name))]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						active: sort === "price",
						onClick: () => setSort("price"),
						children: "Lowest price"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						active: sort === "save",
						onClick: () => setSort("save"),
						children: "Biggest cut"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
						active: sort === "name",
						onClick: () => setSort("name"),
						children: "A–Z"
					})
				]
			}),
			query.trim().length < 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-sm text-muted",
				children: "Try torque wrench, milk, or chicken breast."
			}) : null,
			live.status === "ready" && query.trim().length >= 2 && rows.some((deal) => windowOf(deal.validFrom, deal.validTo) === "preview") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Some of these open soon. They are not on sale yet."
			}) : null,
			live.status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm text-muted",
				children: "Searching live flyers…"
			}) : null,
			live.status === "error" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: live.error
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: live.retry,
					className: "mt-4 h-11 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink",
					children: "Try again"
				})]
			}) : null,
			live.status === "ready" && query.trim().length >= 2 ? rows.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "py-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl",
						children: "No matches"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted",
						children: [
							"Nothing on this week's flyers for “",
							query.trim(),
							"”."
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onAsk(`What should I buy instead of ${query.trim()} from this week's flyer deals?`),
						className: "mt-4 h-11 rounded-full bg-accent px-4 text-sm font-semibold text-accent-ink",
						children: "Ask Grok for a stand-in"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-sm text-muted",
				children: [rows.length, " prices"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "divide-y divide-line",
				children: rows.map((deal) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealRow, {
					deal,
					onOpen: onOpenDeal
				}, deal.id))
			})] }) : null
		]
	});
}
function ListView({ onOpenDeal, onAsk, pending }) {
	const items = useSavr((s) => s.items);
	const deals = useSavr((s) => s.deals);
	const check = useSavr((s) => s.check);
	const setQty = useSavr((s) => s.setQty);
	const toggle = useSavr((s) => s.toggle);
	const clearChecked = useSavr((s) => s.clearChecked);
	const zone = timeZoneForPostal(useSavr((s) => s.postal));
	const postal = useSavr((s) => s.postal);
	const watches = useSavr((s) => s.watches ?? []);
	const removeWatch = useSavr((s) => s.removeWatch);
	const remember = useSavr((s) => s.remember);
	const swapDeal = useSavr((s) => s.swapDeal);
	const [pricing, setPricing] = (0, import_react.useState)(false);
	const rows = items.flatMap((item) => {
		const deal = deals[item.dealId];
		return deal ? [{
			item,
			deal
		}] : [];
	});
	const openRows = rows.filter((row) => !row.item.checked);
	const spend = openRows.reduce((sum, row) => sum + (row.deal.price ?? 0) * row.item.qty, 0);
	const was = openRows.reduce((sum, row) => {
		return sum + (row.deal.regular && row.deal.price && row.deal.regular > row.deal.price ? row.deal.regular : row.deal.price ?? 0) * row.item.qty;
	}, 0);
	const bought = rows.some((row) => row.item.checked);
	const merchants = [...new Set(rows.map((row) => row.deal.merchant))];
	async function reprice() {
		if (pricing || !openRows.length) return;
		setPricing(true);
		try {
			const result = await priceBasket({ data: {
				postal,
				lines: openRows.map((row) => ({
					name: row.deal.name,
					qty: row.item.qty,
					pre: row.deal.pre,
					post: row.deal.post
				}))
			} });
			if (!result.ok) {
				toast(result.error);
				return;
			}
			let moved = 0;
			openRows.forEach((row, index) => {
				const next = result.rows[index]?.deal;
				if (!next || next.id === row.deal.id) return;
				if (!sameMeasure(row.deal, next)) return;
				if (compareKey(next) + .05 >= compareKey(row.deal)) return;
				remember(next);
				swapDeal(row.deal.id, next.id, row.item.qty);
				moved += 1;
			});
			toast(moved ? `Moved ${moved} ${moved === 1 ? "item" : "items"} to a cheaper store.` : "This list is already at the cheapest flyer prices.");
		} catch {
			toast("Couldn't price the list. Try again.");
		} finally {
			setPricing(false);
		}
	}
	if (!rows.length) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pt-5 md:pt-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl leading-none",
				children: "Your list"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WatchList, {
				watches,
				onRemove: removeWatch
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 rounded-3xl border border-line px-5 py-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-3xl",
					children: "Nothing clipped yet"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-md text-sm text-muted",
					children: "Search a product or open a flyer, then add the price. Grok can split the trip once something is on the list."
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pt-5 md:pt-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl leading-none",
				children: "Your list"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5 rounded-3xl bg-paper p-5 text-ink",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-medium uppercase tracking-widest text-ink/60",
						children: "Still to buy"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 font-display text-5xl leading-none tabular-nums",
						children: money(spend)
					}),
					was > spend ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-ink/70",
						children: [money(was - spend), " under the printed regular"]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-ink/70",
						children: "Live flyer prices"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: pending || pricing || openRows.length === 0,
						onClick: () => void reprice(),
						className: "mt-4 h-12 w-full rounded-full bg-surface-2 text-sm font-semibold text-ink disabled:opacity-40",
						children: pricing ? "Checking this week's prices…" : "Price this week"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						disabled: pending || openRows.length === 0,
						onClick: () => onAsk(SPLIT_PROMPT),
						className: "mt-2 h-12 w-full rounded-full bg-accent text-sm font-semibold text-accent-ink disabled:opacity-40",
						children: "Plan the trip with Grok"
					})
				]
			}),
			bought ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: clearChecked,
				className: "mt-3 h-11 text-sm font-medium text-muted",
				children: "Remove bought"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WatchList, {
				watches,
				onRemove: removeWatch
			}),
			merchants.map((merchant) => {
				const group = rows.filter((row) => row.deal.merchant === merchant);
				const sub = group.filter((row) => !row.item.checked).reduce((sum, row) => sum + (row.deal.price ?? 0) * row.item.qty, 0);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-baseline justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-2xl",
							children: merchant
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-muted tabular-nums",
							children: money(sub)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 flex flex-col gap-3",
						children: group.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
							className: "rounded-2xl bg-surface p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start gap-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										"aria-label": row.item.checked ? "Mark not bought" : "Mark bought",
										"aria-pressed": row.item.checked,
										onClick: () => check(row.item.dealId, !row.item.checked),
										className: "grid size-11 shrink-0 place-items-center rounded-full border border-line",
										children: row.item.checked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-5 text-accent" }) : null
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => onOpenDeal(row.deal),
										className: "min-w-0 flex-1 text-left",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: row.item.checked ? "block truncate font-medium line-through opacity-60" : "block truncate font-medium",
											children: row.deal.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block truncate text-sm text-muted",
											children: windowOf(row.deal.validFrom, row.deal.validTo) === "preview" ? `Opens ${opensPhrase(row.deal.validFrom, Date.now(), zone)} · wait to buy` : row.deal.online ? "Online" : "Flyer"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "text-right",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "font-display text-xl leading-none tabular-nums",
											children: row.deal.price != null ? money(row.deal.price * row.item.qty) : "—"
										}), unitRead(row.deal).label ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 text-xs text-muted",
											children: priceLabel(row.deal.price, unitRead(row.deal))
										}) : null]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": "Decrease quantity",
											disabled: row.item.qty <= 1,
											onClick: () => setQty(row.item.dealId, row.item.qty - 1),
											className: "grid size-11 place-items-center rounded-full bg-surface-2 disabled:opacity-40",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minus, { className: "size-4" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "w-6 text-center tabular-nums",
											children: row.item.qty
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": "Increase quantity",
											onClick: () => setQty(row.item.dealId, row.item.qty + 1),
											className: "grid size-11 place-items-center rounded-full bg-surface-2",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" })
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => toggle(row.deal),
									className: "inline-flex h-11 items-center gap-1 px-2 text-sm text-muted",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" }), "Remove"]
								})]
							})]
						}, row.item.dealId))
					})]
				}, merchant);
			})
		]
	});
}
function WatchList({ watches, onRemove }) {
	if (!watches.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-medium uppercase tracking-widest text-muted",
				children: "Watching"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 flex flex-col gap-2",
				children: watches.map((watch) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 rounded-2xl bg-surface px-4 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "min-w-0 flex-1 text-sm",
						children: [
							watch.query,
							" at or under ",
							money(watch.under)
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onRemove(watch.id),
						className: "h-11 text-sm text-muted",
						children: "Remove"
					})]
				}, watch.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Checked once a day. A ping only shows up when the price hits."
			})
		]
	});
}
function PlaceSheet({ placeId, postal: currentPostal, onClose, onChoose, onPostal, onLocate }) {
	const [postal, setPostal] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-50",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "absolute inset-0 bg-ink/70",
			"aria-label": "Close",
			onClick: onClose
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "place-title",
			className: "absolute inset-x-0 bottom-0 max-h-dvh overflow-y-auto rounded-t-3xl bg-surface px-4 pt-4 pb-8 md:inset-x-auto md:left-1/2 md:w-full md:max-w-lg md:-translate-x-1/2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "place-title",
						className: "font-display text-3xl",
						children: "Your area"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-label": "Close",
						onClick: onClose,
						className: "grid size-11 place-items-center rounded-full bg-surface-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-5" })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Any Canadian postal code. Flyers follow the ads published there."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => {
						onLocate();
						onClose();
					},
					className: "mt-4 h-12 w-full rounded-full bg-accent text-sm font-semibold text-accent-ink",
					children: "Use my location"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex gap-2",
					onSubmit: (event) => {
						event.preventDefault();
						const next = normalizePostal(postal);
						if (!next) {
							setError("Use a full Canadian postal code, like V6B 2W9.");
							return;
						}
						onPostal(next);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: postal,
						onChange: (event) => {
							setPostal(event.target.value);
							setError("");
						},
						placeholder: "Postal code",
						"aria-label": "Postal code",
						autoCapitalize: "characters",
						className: "h-12 min-w-0 flex-1 rounded-full bg-surface-2 px-4 text-base outline-none focus:ring-2 focus:ring-accent"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "h-12 rounded-full bg-surface-2 px-4 text-sm font-semibold",
						children: "Set"
					})]
				}),
				error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex flex-col gap-2",
					children: PLACES.map((place) => {
						const matched = placeFromPostal(currentPostal)?.id;
						const active = matched ? place.id === matched : place.id === placeId;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => {
								onChoose(place.id);
								onClose();
							},
							className: cn("flex h-12 items-center justify-between rounded-2xl px-4 text-left", active ? "bg-accent text-accent-ink" : "bg-surface-2"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium",
								children: place.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-sm tabular-nums",
								children: formatPostal(place.postal)
							})]
						}, place.id);
					})
				})
			]
		})]
	});
}
var TABS = [
	{
		id: "flyers",
		label: "Flyers",
		icon: Newspaper
	},
	{
		id: "items",
		label: "Search",
		icon: Search
	},
	{
		id: "list",
		label: "List",
		icon: ListChecks
	},
	{
		id: "grok",
		label: "Grok",
		icon: Sparkles
	}
];
function App({ tab, onTab }) {
	const asker = useAskShopper();
	const area = useAutoPlace();
	useWatchChecks(area.postal);
	const count = useSavr((s) => s.items.length);
	const remember = useSavr((s) => s.remember);
	const [dealId, setDealId] = (0, import_react.useState)(null);
	const [peek, setPeek] = (0, import_react.useState)(null);
	const [placeOpen, setPlaceOpen] = (0, import_react.useState)(false);
	const [query, setQuery] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		useSavr.getState().dropExpired();
		const id = window.setInterval(() => useSavr.getState().dropExpired(), 6e4);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		if (tab !== "grok") window.scrollTo(0, 0);
	}, [tab]);
	(0, import_react.useEffect)(() => {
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
	(0, import_react.useEffect)(() => {
		const onKey = (event) => {
			if (event.key !== "Escape") return;
			if (dealId) setDealId(null);
			else setPlaceOpen(false);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [dealId, placeOpen]);
	function ask(message) {
		setDealId(null);
		onTab("grok");
		asker.ask(message);
	}
	function openDeal(deal) {
		remember(deal);
		setPeek(null);
		setDealId(deal.id);
	}
	function openFlyer(deal) {
		remember(deal);
		if (!deal.flyerId || deal.online || !deal.spot) {
			setDealId(deal.id);
			return;
		}
		setDealId(null);
		setPeek(deal);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-line bg-bg px-4 py-6 md:flex",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-4xl italic leading-none",
						children: "Savr"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: labelForPostal(area.postal)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: formatPostal(area.postal)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "mt-8 flex flex-col gap-1",
						"aria-label": "Primary",
						children: TABS.map((item) => {
							const Icon = item.icon;
							const active = tab === item.id;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								"aria-current": active ? "page" : void 0,
								onClick: () => onTab(item.id),
								className: cn("flex h-12 items-center gap-3 rounded-xl px-3 text-left", active ? "bg-surface-2 text-fg" : "text-muted"),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: cn("size-5", active && "text-accent") }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium",
										children: item.label
									}),
									item.id === "list" && count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-auto rounded-full bg-accent px-2 text-xs font-semibold text-accent-ink tabular-nums",
										children: count
									}) : null
								]
							}, item.id);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-auto text-sm text-muted",
						children: "Live weekly flyers"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: cn("md:pl-60", tab === "grok" ? "pb-40" : "pb-28 md:pb-12"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto w-full max-w-6xl px-4 md:px-8",
					children: [
						tab === "flyers" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyersView, {
							postal: area.postal,
							placeName: labelForPostal(area.postal),
							locating: area.locating,
							fromGps: area.fromGps,
							onOpenPlace: () => setPlaceOpen(true),
							onSearch: (next) => {
								setQuery(next);
								onTab("items");
							},
							onOpenDeal: openDeal
						}) : null,
						tab === "items" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemsView, {
							postal: area.postal,
							query,
							setQuery,
							onOpenDeal: openDeal,
							onAsk: ask
						}) : null,
						tab === "list" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListView, {
							onOpenDeal: openDeal,
							onAsk: ask,
							pending: asker.pending
						}) : null,
						tab === "grok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GrokView, {
							asker,
							onOpenDeal: openDeal,
							onOpenFlyer: openFlyer
						}) : null
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg md:hidden",
				style: { paddingBottom: "env(safe-area-inset-bottom)" },
				"aria-label": "Primary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid h-16 grid-cols-4",
					children: TABS.map((item) => {
						const Icon = item.icon;
						const active = tab === item.id;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							"aria-current": active ? "page" : void 0,
							onClick: () => onTab(item.id),
							className: cn("flex flex-col items-center justify-center gap-1 text-xs", active ? "text-fg" : "text-muted"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: cn("size-5", active && "text-accent") }), item.id === "list" && count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute -top-2 -right-3 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-xs font-semibold text-accent-ink tabular-nums",
									children: count > 9 ? "9+" : count
								}) : null]
							}), item.label]
						}, item.id);
					})
				})
			}),
			dealId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DealDrawer, {
				dealId,
				postal: area.postal,
				onClose: () => setDealId(null),
				onOpen: setDealId,
				onAsk: ask,
				onFlyer: openFlyer
			}) : null,
			peek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlyerPeek, {
				deal: peek,
				postal: area.postal,
				onClose: () => setPeek(null),
				onOpenDeal: openDeal
			}) : null,
			placeOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PlaceSheet, {
				placeId: area.place.id,
				postal: area.postal,
				onClose: () => setPlaceOpen(false),
				onChoose: area.choose,
				onPostal: (postal) => {
					area.usePostal(postal);
					setPlaceOpen(false);
				},
				onLocate: area.locate
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
				theme: "dark",
				position: "top-center",
				toastOptions: { style: {
					background: "var(--color-surface)",
					color: "var(--color-fg)",
					border: "1px solid var(--color-line)"
				} }
			})
		]
	});
}
function Home() {
	const { tab } = Route.useSearch();
	const navigate = Route.useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(App, {
		tab,
		onTab: (next) => {
			navigate({
				search: { tab: next },
				replace: true
			});
		}
	});
}
export { Home as component };
