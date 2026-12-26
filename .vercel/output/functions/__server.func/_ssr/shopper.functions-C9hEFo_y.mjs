import { t as createServerRpc } from "./createServerRpc-BYs_ScYe.mjs";
import { t as createServerFn } from "./ssr.mjs";
import { _ as windowOf, c as localDay, d as opensPhrase, h as topOffers, l as normalizePostal, m as timeZoneForPostal, u as offerScore } from "./live-types-BFzwnnev.mjs";
import { a as liveFlyerItems, f as searchLive, l as priceLabel, o as liveFlyers, p as unitRead, s as perPound, t as compareKey, u as sameMeasure } from "./unit-CPaq-MeI.mjs";
// node_modules/.nitro/vite/services/ssr/assets/shopper.functions-C9hEFo_y.js
var HINTS = [
	"chicken breast",
	"ground beef",
	"chicken",
	"beef",
	"pork",
	"salmon",
	"eggs",
	"milk",
	"bread",
	"yogurt",
	"butter",
	"cheese",
	"coffee",
	"bananas",
	"strawberries",
	"pasta",
	"rice",
	"potatoes",
	"cereal",
	"olive oil",
	"torque wrench",
	"paper towel"
];
function cell(value) {
	return value.replace(/[|\n\r]/g, " ").slice(0, 140);
}
function mixedDeal(name) {
	if (/\bmilk\b/i.test(name) && /\b(2\s*%|1\s*%|skim|homo|3\.25)\b/i.test(name) && !/chocolate|coconut|2\s*go|milkshake|almond|oat/i.test(name)) return false;
	if (/\b(selected|assorted|various|choice of|mix and match)\b/i.test(name)) return true;
	if ((name.match(/,/g) || []).length >= 2) return true;
	return /\bor\b/i.test(name) && /\b(foil|wrap|soap|sheets|softener|tissue|crackers|chips|cream|detergent)\b/i.test(name);
}
function dealLine(deal, timeZone) {
	const regular = deal.regular == null ? "" : deal.regular.toFixed(2);
	const note = [
		deal.story,
		deal.pre,
		deal.post
	].filter(Boolean).join(" ");
	const when = windowOf(deal.validFrom, deal.validTo) === "preview" ? `preview starts ${opensPhrase(deal.validFrom, Date.now(), timeZone)}` : "on sale now";
	const unit = unitRead(deal);
	const shown = priceLabel(deal.price, unit);
	const weight = deal.price == null ? null : perPound(deal.price, unit.basis);
	const perlb = weight == null ? "" : weight.toFixed(2);
	const kind = mixedDeal(deal.name) ? "mixed set" : "this product";
	return `${deal.id} | ${cell(deal.merchant)} | ${cell(deal.name)} | ${shown} | ${perlb} | ${regular} | ${cell(note)} | ${deal.online ? "online" : "flyer"} | ${when} | ${kind}`;
}
function mentionsWait(reply) {
	return /\b(wait|tomorrow|hasn't started|has not started|not on sale|not yet|opens|starts|preview)\b/i.test(reply);
}
function waitSentence(deals, timeZone) {
	const first = deals.filter((deal) => windowOf(deal.validFrom, deal.validTo) === "preview").sort((a, b) => Date.parse(a.validFrom) - Date.parse(b.validFrom))[0];
	if (!first) return "";
	const when = opensPhrase(first.validFrom, Date.now(), timeZone);
	return `Wait and buy ${when === "tomorrow" || when === "today" ? "tomorrow" : `on ${when}`}. That price is still a preview and is not on sale yet.`;
}
function withPreviewWait(reply, deals, picks, timeZone) {
	const pool = picks.length ? picks : deals;
	const pickedPreview = pool.some((deal) => windowOf(deal.validFrom, deal.validTo) === "preview");
	const onlyPreview = deals.length > 0 && deals.every((deal) => windowOf(deal.validFrom, deal.validTo) !== "current") && deals.some((deal) => windowOf(deal.validFrom, deal.validTo) === "preview");
	if (!pickedPreview && !onlyPreview || mentionsWait(reply)) return reply;
	const extra = waitSentence(pool, timeZone);
	return extra ? `${reply} ${extra}` : reply;
}
async function grok(apiKey, system, user, maxTokens) {
	return fetch("https://api.x.ai/v1/chat/completions", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${apiKey}`
		},
		signal: AbortSignal.timeout(28e3),
		body: JSON.stringify({
			model: "grok-4.5",
			temperature: .2,
			max_tokens: maxTokens,
			response_format: { type: "json_object" },
			messages: [{
				role: "system",
				content: system
			}, {
				role: "user",
				content: user
			}]
		})
	});
}
function jsonObject(text) {
	const start = text.indexOf("{");
	const end = text.lastIndexOf("}");
	if (start < 0 || end <= start) return null;
	try {
		return JSON.parse(text.slice(start, end + 1));
	} catch {
		return null;
	}
}
var OVERVIEW = [
	"chicken breast",
	"ground beef",
	"milk",
	"coffee",
	"detergent"
];
var looked = /* @__PURE__ */ new Map();
var FILLER = /* @__PURE__ */ new Set([
	"where",
	"can",
	"i",
	"you",
	"buy",
	"get",
	"find",
	"a",
	"an",
	"the",
	"me",
	"my",
	"this",
	"week",
	"for",
	"under",
	"below",
	"less",
	"than",
	"over",
	"above",
	"cheap",
	"cheapest",
	"best",
	"deal",
	"deals",
	"please",
	"want",
	"need",
	"looking",
	"some",
	"any",
	"with",
	"from",
	"near",
	"around",
	"about",
	"what",
	"which",
	"how",
	"when",
	"should",
	"is",
	"are",
	"there",
	"in",
	"on",
	"at",
	"to",
	"of",
	"and",
	"or",
	"dollar",
	"dollars",
	"cad",
	"bucks",
	"price",
	"priced",
	"something",
	"worth",
	"buying",
	"compare",
	"store",
	"stores",
	"favourite",
	"favourites",
	"favorite",
	"favorites",
	"hearted",
	"anything",
	"rushing",
	"hype",
	"do",
	"does",
	"would",
	"could",
	"show",
	"one",
	"inch",
	"inches",
	"sorry",
	"meant",
	"mean",
	"actually",
	"check",
	"yes",
	"yeah",
	"yep",
	"nope",
	"just",
	"really",
	"still",
	"also",
	"instead",
	"its",
	"it's",
	"it",
	"that",
	"those",
	"them",
	"they",
	"was",
	"were",
	"sale",
	"sales",
	"flyer",
	"flyers",
	"weekly",
	"live",
	"sure",
	"right",
	"ok",
	"okay",
	"thanks",
	"thank",
	"hey",
	"hello",
	"hi",
	"not",
	"see",
	"look",
	"confirm",
	"whether",
	"same",
	"too",
	"very",
	"now",
	"today",
	"your",
	"im",
	"out",
	"there",
	"now",
	"good",
	"today",
	"here",
	"nearby"
]);
function budgetOf(message) {
	const tagged = message.match(/\b(?:under|below|less than|cheaper than|max(?:imum)?|up to)\s*\$?\s*(\d{1,5})\b/i) || message.match(/\b(\d{2,5})\s*\$/) || message.match(/\$\s*(\d{2,5})\b/);
	if (!tagged) return null;
	const n = Number(tagged[1]);
	return Number.isFinite(n) && n >= 1 && n < 1e5 ? n : null;
}
function sizeOf(message) {
	const match = message.match(/\b(\d{2,3})\s*(?:["”″]|-?\s*inch(?:es)?|-?\s*in\b)/i);
	if (!match) return null;
	const n = Number(match[1]);
	return n >= 10 && n <= 120 ? n : null;
}
function productWords(message) {
	return message.replace(/\b(?:under|below|less than|cheaper than|max(?:imum)?|up to)\s*\$?\s*\d{1,5}\b/gi, " ").replace(/\b\d{2,5}\s*\$/g, " ").replace(/\$\s*\d{2,5}\b/g, " ").replace(/\b\d{2,3}\s*(?:["”″]|-?\s*inch(?:es)?|-?\s*in\b)/gi, " ").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word && !FILLER.has(word) && !/^\d+$/.test(word));
}
var STAPLE_QUERY = {
	milk: ["2% milk", "homo milk"],
	butter: ["salted butter"],
	coffee: ["ground coffee", "instant coffee"],
	bananas: ["fresh bananas"],
	"paper towel": ["bounty paper towel"]
};
function planFor(message) {
	const budget = budgetOf(message);
	const size = sizeOf(message);
	const low = message.toLowerCase();
	const hits = HINTS.filter((hint) => low.includes(hint));
	if (hits.length) {
		const extra = hits.flatMap((hint) => STAPLE_QUERY[hint] ?? []);
		return {
			queries: [.../* @__PURE__ */ new Set([...hits, ...extra])].slice(0, 4),
			overview: false,
			budget,
			size,
			label: hits.join(", ")
		};
	}
	if (/dinner|breakfast|meal|cook|recipe/i.test(message)) return {
		queries: [
			"chicken breast",
			"eggs",
			"pasta",
			"ground beef"
		],
		overview: false,
		budget,
		size,
		label: "dinner"
	};
	const words = productWords(message);
	if (words.length) {
		const queries = [];
		if (words.some((word) => word === "tv" || word === "tvs" || word === "television")) {
			if (size) queries.push(`${size}" tv`);
			queries.push("tv");
		} else {
			const phrase = words.join(" ").slice(0, 60);
			queries.push(phrase);
			const longest = words.filter((word) => word.length >= 5 && !GENERIC_WORD.has(word)).sort((a, b) => b.length - a.length)[0];
			if (longest && longest !== phrase) queries.push(longest);
		}
		return {
			queries: [...new Set(queries.filter(Boolean))].slice(0, 3),
			overview: false,
			budget,
			size,
			label: words.join(" ")
		};
	}
	return {
		queries: OVERVIEW,
		overview: true,
		budget: null,
		size: null,
		label: ""
	};
}
function namedSize(name, size) {
	const text = name.toLowerCase();
	return text.includes(`${size}"`) || text.includes(`${size}”`) || text.includes(`${size}″`) || text.includes(`${size} inch`) || text.includes(`${size}-inch`) || text.includes(`${size}-in`) || text.includes(`${size} in`);
}
var GENERIC_WORD = /* @__PURE__ */ new Set([
	"bar",
	"bars",
	"set",
	"sets",
	"kit",
	"kits",
	"pack",
	"packs",
	"box",
	"bag",
	"case",
	"tool",
	"tools",
	"piece",
	"item",
	"sale",
	"size",
	"large",
	"small",
	"each",
	"selected",
	"assorted",
	"accessory",
	"accessories"
]);
function stem(word) {
	const value = word.toLowerCase();
	if (value.length > 4 && value.endsWith("ies")) return `${value.slice(0, -3)}y`;
	if (value.length > 4 && value.endsWith("es")) return value.slice(0, -2);
	if (value.length > 3 && value.endsWith("s") && !value.endsWith("ss")) return value.slice(0, -1);
	return value;
}
function hasToken(text, word) {
	const token = stem(word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	return new RegExp(`\\b${token}(?:s|es)?\\b`, "i").test(text);
}
function edits(left, right) {
	if (left === right) return 0;
	if (Math.abs(left.length - right.length) > 2) return 9;
	let prev = Array.from({ length: right.length + 1 }, (_, index) => index);
	for (let i = 1; i <= left.length; i++) {
		const cur = [i];
		for (let j = 1; j <= right.length; j++) {
			const cost = left[i - 1] === right[j - 1] ? 0 : 1;
			cur[j] = Math.min(cur[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
		}
		prev = cur;
	}
	return prev[right.length] ?? 9;
}
function tokenDistance(word, token) {
	const left = stem(word);
	const right = stem(token);
	if (!left || !right) return 9;
	if (left === right) return 0;
	if (left.length < 3) return 9;
	const limit = left.length <= 4 ? 1 : 2;
	const gap = edits(left, right);
	return gap <= limit ? gap : 9;
}
function coverDistance(name, words) {
	const tokens = name.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length > 1);
	if (!tokens.length) return 99;
	let total = 0;
	for (const word of words) {
		let best = 9;
		for (const token of tokens) best = Math.min(best, tokenDistance(word, token));
		if (best >= 9) return 99;
		total += best;
	}
	return total;
}
function matchingDeals(deals, label) {
	const words = label.toLowerCase().split(/\s+/).filter((word) => word.length > 1);
	if (!words.length) return deals;
	const phrase = words.join(" ");
	const score = (deal) => {
		const name = deal.name.toLowerCase();
		let value = words.filter((word) => hasToken(name, word)).length * 8;
		if (name.includes(phrase)) value += 40;
		if (mixedDeal(name)) value -= 40;
		if (deal.online) value -= 3;
		return value;
	};
	const ranked = deals.map((deal) => ({
		deal,
		distance: coverDistance(deal.name, words)
	})).filter((row) => row.distance < 99);
	const exact = ranked.filter((row) => row.distance === 0);
	const chosen = exact.length ? exact : ranked;
	const plain = chosen.filter((row) => !mixedDeal(row.deal.name) && !sideFlavor(row.deal.name, words));
	const kept = preferStaple(plain.length >= 2 ? plain : chosen, words);
	kept.sort((a, b) => a.distance - b.distance || score(b.deal) - score(a.deal) || compareKey(a.deal) - compareKey(b.deal) || a.deal.name.localeCompare(b.deal.name));
	return kept.map((row) => row.deal);
}
function preferStaple(rows, words) {
	if (words.length !== 1) return rows;
	const head = words[0];
	if (head === "milk") {
		const dairy = rows.filter((row) => /\b(2\s*%|1\s*%|3\.25|homo|skim|4\s*l|2\s*l)\b/i.test(row.deal.name) && !/2\s*go|chocolate|coconut|evaporated|condensed|almond|oat|milkshake/i.test(row.deal.name));
		if (dairy.length) return dairy;
	}
	if (head === "butter") {
		const dairy = rows.filter((row) => /\bbutter\b/i.test(row.deal.name) && !/peanut|almond|cookie|body|cocoa|garlic|chocolate|shea|protein|cashew|sunflower|apple|pretzel|\bbar\b/i.test(row.deal.name));
		if (dairy.length) return dairy;
	}
	if (head === "coffee") {
		const brew = rows.filter((row) => /ground|bean|instant|k-?\s*cup|pod/i.test(row.deal.name) && !/3\s*in\s*1|3in1|cream|whitener|latte/i.test(row.deal.name));
		if (brew.length) return brew;
	}
	return rows;
}
var SIDE_FLAVOR = [
	"chocolate",
	"coconut",
	"almond",
	"oat",
	"evaporated",
	"condensed",
	"flavoured",
	"flavored",
	"milkshake",
	"garlic",
	"cooking",
	"chips",
	"bites",
	"dried"
];
function sideFlavor(name, words) {
	const text = name.toLowerCase();
	if (SIDE_FLAVOR.some((side) => text.includes(side) && !words.some((word) => word.includes(side)))) return true;
	if (words.includes("coffee") && /\b\d{2,3}\s*ml\b/.test(text) && !/ground|bean|instant|k-cup|pod|tin/.test(text)) return true;
	return false;
}
function focusDeals(deals, plan) {
	let rows = deals;
	if (!plan.overview && plan.label && plan.label !== "dinner") rows = matchingDeals(rows, plan.label);
	if (/\btvs?\b|\btelevision\b/.test(plan.label)) {
		const sets = rows.filter((deal) => /\b(tv|tvs|television)\b/i.test(deal.name) && !/\b(mount|stand|bracket|hanger|cart)\b/i.test(deal.name));
		if (sets.length) rows = sets;
	}
	if (plan.size) {
		const sized = rows.filter((deal) => namedSize(deal.name, plan.size ?? 0));
		if (sized.length) rows = sized;
	}
	if (plan.label === "dinner") {
		const protein = /chicken|beef|pork|salmon|turkey|fish/i;
		rows = [...rows].sort((a, b) => Number(protein.test(b.name)) - Number(protein.test(a.name)) || (a.price ?? 1e9) - (b.price ?? 1e9));
	}
	const priced = rows.filter((deal) => deal.price != null);
	const ordered = priced.length ? priced : rows;
	if (plan.budget) {
		const under = ordered.filter((deal) => (deal.price ?? 0) <= (plan.budget ?? 0));
		if (under.length) return under.slice(0, 16);
		return [...ordered].sort((a, b) => (a.price ?? 0) - (b.price ?? 0)).slice(0, 6);
	}
	return ordered.slice(0, 16);
}
async function searchOnce(postal, query) {
	const key = `${postal}:${query.toLowerCase()}`;
	const hit = looked.get(key);
	if (hit && Date.now() - hit.at < 6e5) return hit.deals;
	try {
		const deals = await searchLive(postal, query);
		looked.set(key, {
			at: Date.now(),
			deals
		});
		return deals;
	} catch {
		return [];
	}
}
var STORE_STOP = /* @__PURE__ */ new Set([
	"the",
	"and",
	"for",
	"with",
	"food",
	"mart",
	"plus",
	"market",
	"store",
	"stores",
	"shop",
	"shops",
	"canada",
	"canadian",
	"weekly",
	"fresh",
	"super"
]);
function normWords(value) {
	return value.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
}
function matchStore(message, names) {
	const text = normWords(message);
	if (!text) return "";
	const unique = [...new Set(names.map((name) => name.trim()).filter((name) => name.length > 2))];
	const full = unique.filter((name) => {
		const needle = normWords(name);
		return needle.length > 2 && text.includes(needle);
	});
	if (full.length) return full.sort((a, b) => normWords(b).length - normWords(a).length)[0];
	const scored = unique.filter((name) => normWords(name).split(" ").some((token) => token.length >= 5 && !STORE_STOP.has(token) && text.includes(token)));
	if (scored.length === 1) return scored[0];
	if (scored.length > 1) return scored.sort((a, b) => a.length - b.length)[0];
	return "";
}
async function dealsForStore(postal, merchant, productLabel) {
	const mine = (await liveFlyers(postal)).filter((flyer) => flyer.merchant === merchant).slice(0, 4);
	if (!mine.length) return [];
	const all = (await Promise.all(mine.map((flyer) => liveFlyerItems(postal, flyer.id, flyer.merchant, flyer.merchantId).catch(() => [])))).flat();
	if (productLabel) return matchingDeals(all, productLabel).slice(0, 16);
	const best = topOffers(all, 16);
	if (best.length >= 4) return best;
	return all.filter((deal) => deal.price != null).sort((a, b) => (offerScore(b) ?? 0) - (offerScore(a) ?? 0) || (a.price ?? 1e9) - (b.price ?? 1e9)).slice(0, 16);
}
function productBesideStore(label, merchant) {
	const storePhrase = normWords(merchant);
	const store = new Set(storePhrase.split(" ").filter((word) => word.length > 2 && !STORE_STOP.has(word)));
	return label.replace(storePhrase, " ").split(/\s+/).map((word) => word.trim()).filter((word) => word.length > 2 && !store.has(word)).join(" ");
}
async function gather(postal, queries, overview, hearts = []) {
	const batches = await Promise.all(queries.map((query) => searchOnce(postal, query)));
	const seen = /* @__PURE__ */ new Set();
	const deals = [];
	for (const batch of batches) {
		let added = 0;
		for (const deal of batch) {
			if (seen.has(deal.id)) continue;
			seen.add(deal.id);
			deals.push(deal);
			added += 1;
			if (!overview && added >= 16) break;
		}
	}
	deals.sort((a, b) => {
		if (overview) return (offerScore(b) ?? 0) - (offerScore(a) ?? 0) || (a.price ?? 1e9) - (b.price ?? 1e9);
		return Number(a.online) - Number(b.online) || (a.price ?? 1e9) - (b.price ?? 1e9);
	});
	if (!hearts.length) return deals.slice(0, 36);
	const mine = deals.filter((deal) => hearts.includes(deal.merchant.trim().toLowerCase()));
	const rest = deals.filter((deal) => !hearts.includes(deal.merchant.trim().toLowerCase()));
	return [...mine, ...rest].slice(0, 36);
}
function resolveMessage(message, history, names) {
	const merchant = matchStore(message, names);
	const label = productWords(message).join(" ");
	const product = merchant ? productBesideStore(label, merchant) : label;
	const pointer = /\b(it|that|this|them|those|same)\b/i.test(message);
	const correction = /\b(sorry|meant|mean)\b/i.test(message);
	if (product.trim() && !pointer) return message;
	if (!pointer && !correction && !merchant) return message;
	const prior = [...history].reverse().find((turn) => {
		if (turn.role !== "user") return false;
		const named = matchStore(turn.text, names);
		const words = productWords(turn.text).join(" ");
		return (named ? productBesideStore(words, named) : words).trim().length > 0;
	});
	if (!prior) return message;
	return `${prior.text}. ${message}`;
}
async function dealsForQuestion(postal, message, history, hearts = []) {
	let names = [];
	try {
		names = (await liveFlyers(postal)).map((flyer) => flyer.merchant);
	} catch {
		names = [];
	}
	const text = resolveMessage(message, history, names);
	let plan = planFor(text);
	const merchant = matchStore(text, names);
	let productLabel = "";
	if (merchant && !plan.overview && plan.label !== "dinner") {
		productLabel = productBesideStore(plan.label, merchant);
		if (productLabel) {
			const next = planFor(productLabel);
			plan = {
				...next,
				budget: plan.budget,
				size: plan.size ?? next.size
			};
		}
	}
	if (merchant && !productLabel) try {
		const storeDeals = await dealsForStore(postal, merchant, "");
		if (storeDeals.length) return {
			deals: storeDeals,
			store: merchant,
			plan,
			missed: "",
			mixedOnly: ""
		};
	} catch {}
	let pool = [];
	if (merchant && productLabel) try {
		pool = focusDeals(await dealsForStore(postal, merchant, productLabel), plan);
	} catch {
		pool = [];
	}
	if (!plan.overview) {
		const national = focusDeals(await gather(postal, plan.queries, false), plan);
		const seen = new Set(pool.map((deal) => deal.id));
		for (const deal of national) if (!seen.has(deal.id)) pool.push(deal);
		if (merchant && productLabel) {
			const here = pool.filter((deal) => deal.merchant === merchant);
			const elsewhere = pool.filter((deal) => deal.merchant !== merchant && !mixedDeal(deal.name));
			const specificHere = here.filter((deal) => !mixedDeal(deal.name));
			if (specificHere.length) return {
				deals: [...specificHere, ...here.filter((deal) => mixedDeal(deal.name))].slice(0, 8),
				store: merchant,
				plan,
				missed: "",
				mixedOnly: ""
			};
			if (here.some((deal) => mixedDeal(deal.name)) && elsewhere.length) return {
				deals: [...elsewhere, ...here.filter((deal) => mixedDeal(deal.name))].slice(0, 8),
				store: "",
				plan,
				missed: "",
				mixedOnly: merchant
			};
			if (here.length) return {
				deals: here.slice(0, 6),
				store: merchant,
				plan,
				missed: "",
				mixedOnly: merchant
			};
			if (pool.length) return {
				deals: (elsewhere.length ? elsewhere : pool).slice(0, 8),
				store: "",
				plan,
				missed: merchant,
				mixedOnly: ""
			};
		}
		const specific = pool.filter((deal) => !mixedDeal(deal.name));
		return {
			deals: (specific.length ? [...specific, ...pool.filter((deal) => mixedDeal(deal.name))] : pool).slice(0, 24),
			store: "",
			plan,
			missed: "",
			mixedOnly: ""
		};
	}
	let deals = await gather(postal, plan.queries, true, hearts);
	if (deals.length < 8) {
		const extra = await gather(postal, OVERVIEW, true);
		const seen = new Set(deals.map((deal) => deal.id));
		for (const deal of extra) {
			if (seen.has(deal.id)) continue;
			deals.push(deal);
		}
	}
	deals.sort((a, b) => householdRank(b) - householdRank(a) || (a.price ?? 1e9) - (b.price ?? 1e9));
	const mine = hearts.length ? deals.filter((deal) => hearts.includes(deal.merchant.trim().toLowerCase())) : [];
	const rest = hearts.length ? deals.filter((deal) => !hearts.includes(deal.merchant.trim().toLowerCase())) : deals;
	return {
		deals: (mine.length ? [...mine, ...rest] : deals).slice(0, 12),
		store: "",
		plan,
		missed: "",
		mixedOnly: ""
	};
}
function householdRank(deal) {
	let score = offerScore(deal) ?? 0;
	if ((deal.price ?? 0) > 40) score *= .2;
	if (/evaporated|condensed|strip|strips|case of|club size/i.test(deal.name)) score *= .35;
	return score;
}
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
function heartMode(message) {
	return /\b(my stores|favourites|favorites|hearted|worth buying|what'?s worth)\b/i.test(message);
}
function byUnit(rows) {
	return [...rows].sort((a, b) => compareKey(a) - compareKey(b) || a.merchant.localeCompare(b.merchant));
}
function onePerStore(deals) {
	const priced = deals.filter((deal) => deal.price != null && !mixedDeal(deal.name));
	const weights = priced.filter((deal) => deal.price != null && perPound(deal.price, unitRead(deal).basis) != null);
	const pool = weights.length >= 2 ? weights : priced;
	const flyers = pool.filter((deal) => !deal.online);
	const rows = flyers.length >= 2 ? flyers : pool;
	const best = /* @__PURE__ */ new Map();
	for (const deal of rows) {
		const key = deal.merchant.trim().toLowerCase();
		const prev = best.get(key);
		if (!prev || compareKey(deal) < compareKey(prev)) best.set(key, deal);
	}
	return byUnit([...best.values()]).slice(0, 10);
}
function orderHearts(deals, hearts, only) {
	if (!hearts.length) return {
		deals,
		note: ""
	};
	const mine = deals.filter((deal) => hearts.includes(deal.merchant.trim().toLowerCase()));
	const rest = deals.filter((deal) => !hearts.includes(deal.merchant.trim().toLowerCase()));
	if (only && mine.length) return {
		deals: mine,
		note: "These rows are only the shopper's hearted stores."
	};
	if (only) return {
		deals,
		note: "None of the hearted stores have this. These rows are other stores."
	};
	return {
		deals: [...mine, ...rest],
		note: mine.length ? "Hearted stores are listed first. Mention a cheaper store if one is not hearted." : ""
	};
}
function money(value) {
	return value == null ? "" : `$${value.toFixed(2)}`;
}
function localReply(deals, timeZone) {
	const priced = deals.filter((deal) => deal.price != null).slice(0, 4);
	return `From this week's live flyers: ${(priced.length ? priced : deals.slice(0, 4)).map((deal) => {
		const unit = unitRead(deal);
		const shown = deal.price == null ? "" : priceLabel(deal.price, unit);
		const per = deal.price == null ? null : perPound(deal.price, unit.basis);
		const eq = per != null && unit.basis !== "lb" ? ` (${per.toFixed(2)}/lb)` : "";
		const was = deal.regular != null && deal.price != null && deal.regular > deal.price ? `, was ${money(deal.regular)}` : "";
		const cut = deal.percent ? `, ${deal.percent}% off` : "";
		const when = windowOf(deal.validFrom, deal.validTo) === "preview" ? `, preview, wait and buy ${opensPhrase(deal.validFrom, Date.now(), timeZone) === "tomorrow" ? "tomorrow" : `on ${opensPhrase(deal.validFrom, Date.now(), timeZone)}`}` : "";
		return `${deal.name}${mixedDeal(deal.name) ? " (mixed set, not the item on its own)" : ""} at ${deal.merchant}${shown ? ` for ${shown}${eq}` : ""}${was}${cut}${when}`;
	}).join(". ")}.`;
}
function autoPicks(deals) {
	const picks = [];
	const seen = /* @__PURE__ */ new Set();
	for (const deal of deals) {
		if (deal.price == null || seen.has(deal.id)) continue;
		seen.add(deal.id);
		picks.push({
			id: deal.id,
			note: deal.percent ? `${deal.percent}% off` : "Live flyer price",
			deal
		});
		if (picks.length === 3) break;
	}
	return picks;
}
function dropInventedMiss(reply, missed) {
	if (missed) return reply;
	return reply.split(/(?<=[.!?])\s+/).filter((sentence) => !/\b(?:does not|doesn't|do not|don't)\s+have\b/i.test(sentence)).join(" ").replace(/\s+/g, " ").trim() || reply;
}
function scrub(reply, deals, timeZone, store) {
	const denies = /\b(no live|nothing matches|does not match|doesn't match|no deals|cannot suggest|can't suggest|not in the current|isn't in|is not in|not in this week)\b/i.test(reply);
	if (deals.length && (denies || /nothing in this week'?s live flyers matched/i.test(reply))) return localReply(deals, timeZone);
	if (store && deals.length >= 4 && /\bonly\b[^.]{0,80}\bdeal/i.test(reply)) return localReply(deals, timeZone);
	return reply;
}
function webText(payload) {
	if (!payload || typeof payload !== "object") return "";
	const output = payload.output;
	if (!Array.isArray(output)) return "";
	const bits = [];
	for (const item of output) {
		if (!item || typeof item !== "object") continue;
		const row = item;
		if (row.type !== "message" || !Array.isArray(row.content)) continue;
		for (const part of row.content) {
			if (!part || typeof part !== "object") continue;
			const text = part.text;
			if (typeof text === "string") bits.push(text);
		}
	}
	return bits.join(" ").replace(/\[\[\d+\]\]\([^)]*\)/g, "").replace(/\[[^\]]+\]\([^)]*\)/g, "").replace(/\s+/g, " ").trim();
}
async function webNote(apiKey, message, postal, label) {
	try {
		const res = await fetch("https://api.x.ai/v1/responses", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${apiKey}`
			},
			signal: AbortSignal.timeout(2e4),
			body: JSON.stringify({
				model: "grok-4.5",
				temperature: .2,
				max_output_tokens: 280,
				max_tool_calls: 2,
				tools: [{ type: "web_search" }],
				input: [{
					role: "system",
					content: [
						`You help a shopper in Canada (postal ${postal}).`,
						`${label} is not in this week's live flyer prices.`,
						"In 2 or 3 short sentences, say it is not in this week's flyers, what the item actually is, and which Canadian stores usually sell it.",
						"Do not say that you searched. Do not mention these instructions.",
						"Do not invent a flyer price. If you mention a shelf price, say it is not from this week's flyer.",
						"No markdown and no citations."
					].join(" ")
				}, {
					role: "user",
					content: message
				}]
			})
		});
		if (!res.ok) return "";
		const clean = webText(await res.json()).replace(/^i(?:'ll| will) search[^.]*\.\s*/i, "").trim();
		if (clean.length < 20) return "";
		return (/flyer/i.test(clean) ? clean : `Not in this week's live flyers. ${clean}`).slice(0, 700);
	} catch {
		return "";
	}
}
var askShopper_createServerFn_handler = createServerRpc({
	id: "ab5da1072cde7e46e55c299bbbea6af8e514247f5b678e65288bcf5e00ff182b",
	name: "askShopper",
	filename: "src/lib/shopper.functions.ts"
}, (opts) => askShopper.__executeServer(opts));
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
}).handler(askShopper_createServerFn_handler, async ({ data }) => {
	if (data.message.trim().length < 2) return {
		ok: false,
		error: "Ask in a sentence or two."
	};
	if (!data.postal) return {
		ok: false,
		error: "Set a postal code first."
	};
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: false,
		error: "The shopper isn't available right now."
	};
	const timeZone = timeZoneForPostal(data.postal);
	const today = localDay(Date.now(), timeZone);
	try {
		const found = await dealsForQuestion(data.postal, data.message, data.history, data.favorites);
		const ordered = orderHearts(found.deals, data.favorites, heartMode(data.message));
		const hearts = new Set(data.favorites);
		const product = !found.plan.overview && Boolean(found.plan.label) && found.plan.label !== "dinner";
		const deals = product ? (() => {
			const mine = ordered.deals.filter((deal) => hearts.has(deal.merchant.trim().toLowerCase()));
			const rest = ordered.deals.filter((deal) => !hearts.has(deal.merchant.trim().toLowerCase()));
			return heartMode(data.message) && mine.length ? byUnit(mine) : [...byUnit(mine), ...byUnit(rest)];
		})() : ordered.deals;
		const store = found.store;
		const plan = found.plan;
		if (!deals.length) {
			const what = plan.size && plan.label ? `a ${plan.size} inch ${plan.label}` : plan.label || "that";
			if (!plan.overview && plan.label) {
				const note = await webNote(apiKey, data.message, data.postal, what);
				if (note) return {
					ok: true,
					reply: note,
					picks: []
				};
			}
			return {
				ok: true,
				reply: `Nothing in this week's live flyers matched ${what} near your postal code.`,
				picks: []
			};
		}
		const fallback = () => {
			const reply = withPreviewWait(localReply(deals, timeZone), deals, [], timeZone).slice(0, 1400);
			const table = product && !store ? onePerStore(deals) : [];
			return {
				ok: true,
				reply,
				picks: table.length >= 2 ? table.map((deal) => ({
					id: deal.id,
					note: deal.percent ? `${deal.percent}% off` : "Live flyer price",
					deal
				})) : autoPicks(deals),
				table: table.length >= 2
			};
		};
		try {
			const listText = data.list.length ? data.list.map((row) => `- ${row.qty} x ${cell(row.name)} at ${cell(row.merchant)}${row.checked ? " (bought)" : ""}`).join("\n") : "(empty)";
			const res = await grok(apiKey, [
				`You are Savr's shopper for live weekly flyers at Canadian postal code ${data.postal}. Today is ${today} in that postal code's time zone.`,
				"The shopper can be anywhere in Canada. Never assume a city.",
				"Use only the LIVE DEALS. Never invent a product, store, or price. Prices are CAD.",
				"If a row says online, call it an online price, not the printed flyer.",
				"A row marked preview is published but not on sale yet. Do not tell the shopper to buy it today.",
				"If you mention a preview deal, say to wait and buy tomorrow when it starts the next day, or name the start date if it is later than tomorrow.",
				"If every matching deal is a preview, say so and tell them to wait. Prefer rows marked on sale now when both exist.",
				"A price like 3.49/100g is not cheaper than 4.99/lb. Use the per lb column when it is filled. The smaller per lb number is the better weight price. Quote the printed unit, and the per lb price when it differs.",
				ordered.note,
				"Answer the question in the first sentence, using only these rows.",
				"A row marked this product is the actual item. A row marked mixed set only mentions it among other products. Never call a mixed set the item they asked for.",
				found.mixedOnly ? `${found.mixedOnly} does not list ${plan.label || "it"} as its own item. Say that first. Then give the actual item from rows marked this product, and mention the mixed set only as a group price.` : "",
				store ? `The question names ${store}. These rows are from that store. They are not the whole flyer.` : found.missed ? `${found.missed} does not have ${plan.label || "this item"} in this week's flyer. Say that first, then quote the other stores.` : "Never call one row the only deal at a store.",
				"The shopper may misspell or correct themselves. Quote the printed name, store, and price.",
				plan.label === "dinner" ? "Suggest one dinner. Lead with a protein, then one other item. Name the store and the price for each." : "",
				plan.size ? `They want about ${plan.size} inch. Only mention rows of that size.` : "",
				plan.budget ? `Their budget is ${plan.budget} CAD. Recommend only rows priced at or under ${plan.budget}. If every row is over it, say none are under ${plan.budget} and quote the cheapest price in the rows.` : "",
				"Answer only from these rows. Never fill the reply with an unrelated product.",
				"Return JSON only: {\"reply\": string, \"picks\": [{\"id\": string, \"note\": string}]}",
				"reply is 2 to 5 short sentences. No markdown and no asterisks.",
				"picks is 1 to 4 ids copied exactly from the live deals. note is under 12 words.",
				"LIVE DEALS",
				"id | store | product | price | per lb | was | note | channel | timing | kind",
				deals.map((deal) => dealLine(deal, timeZone)).join("\n")
			].join("\n"), `SHOPPING LIST (names only, do not invent their prices):\n${listText}\n\nQUESTION:\n${data.message}`, 520);
			if (!res.ok) return fallback();
			const parsed = jsonObject((await res.json()).choices?.[0]?.message?.content ?? "");
			const reply = typeof parsed?.reply === "string" ? parsed.reply.trim() : "";
			if (!reply) return fallback();
			const byId = new Map(deals.map((deal) => [deal.id, deal]));
			const picks = [];
			const seen = /* @__PURE__ */ new Set();
			const rawPicks = Array.isArray(parsed?.picks) ? parsed.picks : [];
			for (const pick of rawPicks) {
				const row = recPick(pick);
				if (!row || seen.has(row.id)) continue;
				const deal = byId.get(row.id);
				if (!deal) continue;
				seen.add(row.id);
				picks.push({
					id: row.id,
					note: row.note,
					deal
				});
				if (picks.length === 4) break;
			}
			const modelPicks = picks.length ? picks : autoPicks(deals);
			const table = product && !store ? onePerStore(deals) : [];
			const chosen = table.length >= 2 ? table.map((deal) => ({
				id: deal.id,
				note: modelPicks.find((pick) => pick.id === deal.id)?.note ?? "",
				deal
			})) : modelPicks;
			return {
				ok: true,
				reply: dropInventedMiss(withPreviewWait(scrub(reply.replace(/\*\*/g, ""), deals, timeZone, store), deals, chosen.map((pick) => pick.deal), timeZone), found.missed).slice(0, 1400),
				picks: chosen,
				table: table.length >= 2
			};
		} catch {
			return fallback();
		}
	} catch {
		return {
			ok: false,
			error: "The shopper couldn't check the flyers. Try again."
		};
	}
});
function recPick(value) {
	if (!value || typeof value !== "object") return null;
	const row = value;
	if (typeof row.id !== "string") return null;
	const note = typeof row.note === "string" ? row.note.replace(/\*\*/g, "").slice(0, 140) : "";
	return {
		id: row.id.trim(),
		note
	};
}
function noteMoney(value) {
	return value == null ? "" : `$${value.toFixed(2)}`;
}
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
function localStoreNote(merchant, deals, timeZone) {
	const bits = deals.slice(0, 3).map((deal) => {
		const price = noteMoney(deal.price);
		const cut = deal.percent ? ` (${deal.percent}% off)` : "";
		const when = windowOf(deal.validFrom, deal.validTo) === "preview" ? `, opens ${opensPhrase(deal.validFrom, Date.now(), timeZone)}` : "";
		return `${deal.name}${price ? ` ${price}` : ""}${cut}${when}`;
	});
	const wait = deals.some((deal) => windowOf(deal.validFrom, deal.validTo) === "preview") ? " Wait to buy until the sale starts." : "";
	return `Good buys at ${merchant} this week: ${bits.join("; ")}.${wait}`;
}
function noteLine(deal, timeZone) {
	const when = windowOf(deal.validFrom, deal.validTo) === "preview" ? `preview starts ${opensPhrase(deal.validFrom, Date.now(), timeZone)}` : "on sale now";
	return `${cell(deal.name)} | ${noteMoney(deal.price) || "n/a"} | ${noteMoney(deal.regular)} | ${deal.percent ?? ""} | ${cell(deal.story)} | ${when}`;
}
var summarizeStore_createServerFn_handler = createServerRpc({
	id: "02cd3b6ed991928eeed60af263bb69c3fe02a79a2b6bc6cd29dbe776729e8696",
	name: "summarizeStore",
	filename: "src/lib/shopper.functions.ts"
}, (opts) => summarizeStore.__executeServer(opts));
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
}).handler(summarizeStore_createServerFn_handler, async ({ data }) => {
	if (!data.postal || !data.merchant || !data.deals.length) return {
		ok: true,
		summary: ""
	};
	const timeZone = timeZoneForPostal(data.postal);
	const local = localStoreNote(data.merchant, data.deals, timeZone);
	const apiKey = process.env.XAI_API_KEY;
	if (!apiKey) return {
		ok: true,
		summary: local
	};
	try {
		const res = await grok(apiKey, [
			`You write a short note about one store's weekly flyer in Canada. The store is ${data.merchant}.`,
			"Use only the DEALS. Never invent a product, store, or price. Prices are CAD.",
			"2 to 4 sentences on what is good to buy at this store this week. Name the product and the price.",
			"Prefer a real discount over a vague item.",
			"If a deal is marked preview, say to wait and not buy it today.",
			"Return JSON only: {\"summary\": string}. No markdown.",
			"DEALS",
			"product | price | was | percent | note | timing",
			data.deals.map((deal) => noteLine(deal, timeZone)).join("\n")
		].join("\n"), data.preview ? "The flyer is still a preview. Tell the shopper to wait." : "The flyer is on sale now.", 280);
		if (!res.ok) return {
			ok: true,
			summary: local
		};
		const parsed = jsonObject((await res.json()).choices?.[0]?.message?.content ?? "");
		const summary = typeof parsed?.summary === "string" ? parsed.summary.replace(/\*\*/g, "").trim() : "";
		if (!summary) return {
			ok: true,
			summary: local
		};
		return {
			ok: true,
			summary: withPreviewWait(summary, [], data.preview ? previewStandins(data.deals) : [], timeZone).slice(0, 700)
		};
	} catch {
		return {
			ok: true,
			summary: local
		};
	}
});
function previewStandins(deals) {
	return deals.slice(0, 1).map((deal) => ({
		id: "note",
		name: deal.name,
		price: deal.price,
		regular: deal.regular,
		percent: deal.percent,
		merchant: "",
		merchantId: "",
		flyerId: "",
		image: "",
		validFrom: deal.validFrom,
		validTo: deal.validTo,
		pre: "",
		post: "",
		story: deal.story,
		online: false
	}));
}
function basketWords(name) {
	const words = name.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length > 2 && !/^(the|and|with|for|from|pack|fresh|select)$/.test(word));
	if (words.length <= 3) return words;
	return words.slice(-3);
}
function cheapestLine(deals, sample) {
	const words = basketWords(sample.name);
	if (!words.length) return null;
	const same = deals.filter((deal) => {
		if (deal.price == null) return false;
		const hay = deal.name.toLowerCase();
		return words.every((word) => hay.includes(word));
	}).filter((deal) => sameMeasure({
		...sample,
		price: null
	}, deal));
	const flyer = same.filter((deal) => !deal.online);
	return [...flyer.length ? flyer : same].sort((a, b) => compareKey(a) - compareKey(b))[0] ?? null;
}
var priceBasket_createServerFn_handler = createServerRpc({
	id: "d4e2894133a354460a9fdbea2ba9b1424f9ead5c024f8d26f4669152e3ff111f",
	name: "priceBasket",
	filename: "src/lib/shopper.functions.ts"
}, (opts) => priceBasket.__executeServer(opts));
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
}).handler(priceBasket_createServerFn_handler, async ({ data }) => {
	if (!data.postal) return {
		ok: false,
		error: "Set a postal code first."
	};
	if (!data.lines.length) return {
		ok: true,
		rows: []
	};
	try {
		return {
			ok: true,
			rows: await Promise.all(data.lines.map(async (line) => {
				const query = basketWords(line.name).join(" ") || line.name;
				const deals = await searchLive(data.postal, query).catch(() => []);
				return {
					name: line.name,
					qty: line.qty,
					deal: cheapestLine(deals, line)
				};
			}))
		};
	} catch {
		return {
			ok: false,
			error: "Couldn't price the list. Try again."
		};
	}
});
export { askShopper_createServerFn_handler, priceBasket_createServerFn_handler, summarizeStore_createServerFn_handler };
