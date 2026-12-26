import { pctOff } from "@/lib/utils";
import { EXTRA_PRODUCTS, EXTRA_SEED, EXTRA_STORES } from "@/data/extra-flyers";

export const WEEK = "Dec 24–30";

export const LANES = ["Grocery", "Home & auto", "Health", "Everything else"] as const;
export type Lane = (typeof LANES)[number];

export const CATEGORIES = [
  "Produce",
  "Meat",
  "Dairy",
  "Bakery",
  "Pantry",
  "Household",
  "Tools",
  "Home",
  "Electronics",
  "Health",
  "Pets",
  "Sports",
  "Drinks",
] as const;
export type Category = (typeof CATEGORIES)[number];

export type Product = {
  id: string;
  name: string;
  category: Category;
  size: string;
  unit: string;
  packaged: boolean;
  regular: number;
  keywords?: string;
};

export const PRODUCTS: Product[] = [
  {
    id: "strawberries",
    name: "Strawberries",
    category: "Produce",
    size: "1 lb",
    unit: "",
    packaged: false,
    regular: 5.99,
  },
  {
    id: "bananas",
    name: "Bananas",
    category: "Produce",
    size: "per lb",
    unit: "/lb",
    packaged: false,
    regular: 0.97,
  },
  {
    id: "broccoli",
    name: "Broccoli crowns",
    category: "Produce",
    size: "each",
    unit: "",
    packaged: false,
    regular: 3.49,
  },
  {
    id: "chicken",
    name: "Chicken breasts",
    category: "Meat",
    size: "skinless",
    unit: "/lb",
    packaged: false,
    regular: 11.99,
  },
  {
    id: "beef",
    name: "Lean ground beef",
    category: "Meat",
    size: "per lb",
    unit: "/lb",
    packaged: false,
    regular: 7.99,
  },
  {
    id: "salmon",
    name: "Atlantic salmon",
    category: "Meat",
    size: "fillet",
    unit: "/lb",
    packaged: false,
    regular: 16.99,
  },
  {
    id: "bacon",
    name: "Bacon",
    category: "Meat",
    size: "375 g",
    unit: "",
    packaged: true,
    regular: 8.99,
  },
  {
    id: "milk",
    name: "2% milk",
    category: "Dairy",
    size: "4 L",
    unit: "",
    packaged: true,
    regular: 7.29,
  },
  {
    id: "eggs",
    name: "Large eggs",
    category: "Dairy",
    size: "12 pack",
    unit: "",
    packaged: true,
    regular: 5.79,
  },
  {
    id: "yogurt",
    name: "Greek yogurt",
    category: "Dairy",
    size: "650 g",
    unit: "",
    packaged: true,
    regular: 6.49,
  },
  {
    id: "bread",
    name: "Sourdough",
    category: "Bakery",
    size: "600 g loaf",
    unit: "",
    packaged: false,
    regular: 4.99,
  },
  {
    id: "pasta",
    name: "Spaghetti",
    category: "Pantry",
    size: "900 g",
    unit: "",
    packaged: true,
    regular: 3.49,
  },
  {
    id: "coffee",
    name: "Coffee",
    category: "Pantry",
    size: "925 g",
    unit: "",
    packaged: true,
    regular: 17.99,
  },
];

export type Store = {
  id: string;
  name: string;
  lane: Lane;
  branches: Record<string, string>;
};

function branches(
  mississauga: string,
  toronto: string,
  brampton: string,
  oakville: string,
  etobicoke: string,
  northyork: string,
  scarborough: string,
  hamilton: string,
): Record<string, string> {
  return {
    mississauga,
    toronto,
    brampton,
    oakville,
    etobicoke,
    northyork,
    scarborough,
    hamilton,
  };
}

export const STORES: Store[] = [
  {
    id: "loblaws",
    name: "Loblaws",
    lane: "Grocery",
    branches: branches(
      "Erin Mills",
      "King West",
      "Queen St",
      "Cornwall",
      "Queensway",
      "Leslie & Sheppard",
      "Warden",
      "Centre Mall",
    ),
  },
  {
    id: "nofrills",
    name: "No Frills",
    lane: "Grocery",
    branches: branches(
      "Dundas & Mavis",
      "Parkdale",
      "Steeles",
      "Kerr",
      "Islington",
      "Jane",
      "Markham Rd",
      "Barton",
    ),
  },
  {
    id: "metro",
    name: "Metro",
    lane: "Grocery",
    branches: branches(
      "Port Credit",
      "The Annex",
      "Main St",
      "Lakeshore",
      "Royal York",
      "Yonge",
      "Kennedy",
      "King St",
    ),
  },
  {
    id: "sobeys",
    name: "Sobeys",
    lane: "Grocery",
    branches: branches(
      "Heartland",
      "Leslieville",
      "Bovaird",
      "Trafalgar",
      "The Queensway",
      "Bayview",
      "Ellesmere",
      "Upper James",
    ),
  },
  {
    id: "walmart",
    name: "Walmart",
    lane: "Grocery",
    branches: branches(
      "Heartland",
      "Dufferin Mall",
      "Steeles",
      "Dundas & Trafalgar",
      "The Queensway",
      "Keele",
      "Markham & Ellesmere",
      "Rymal",
    ),
  },
  {
    id: "freshco",
    name: "FreshCo",
    lane: "Grocery",
    branches: branches(
      "Dixie & Dundas",
      "East York",
      "Queen St",
      "Speers",
      "Brown's Line",
      "Wilson",
      "Lawrence E",
      "Ottawa St",
    ),
  },
  {
    id: "superstore",
    name: "Superstore",
    lane: "Grocery",
    branches: branches(
      "Winston Churchill",
      "Stockyards",
      "Steeles & Kennedy",
      "Burloak",
      "Queensway",
      "Dufferin",
      "Warden",
      "Centennial",
    ),
  },
  {
    id: "basics",
    name: "Food Basics",
    lane: "Grocery",
    branches: branches(
      "Hurontario",
      "Scarborough",
      "Main St",
      "Kerr",
      "Islington",
      "Jane & Finch",
      "Eglinton E",
      "Barton",
    ),
  },
  ...EXTRA_STORES,
];

export const PHOTO_IDS = new Set([
  "strawberries",
  "bananas",
  "broccoli",
  "chicken",
  "beef",
  "salmon",
  "bacon",
  "milk",
  "eggs",
  "yogurt",
  "torquewrench",
]);

export type Deal = {
  id: string;
  productId: string;
  storeId: string;
  price: number;
  featured: boolean;
  limit?: string;
};

const SEED: Array<[string, string, number, 0 | 1]> = [
  ["strawberries", "basics", 2.77, 0],
  ["strawberries", "nofrills", 2.88, 1],
  ["strawberries", "walmart", 2.97, 0],
  ["strawberries", "freshco", 3.0, 0],
  ["strawberries", "loblaws", 3.49, 0],
  ["strawberries", "metro", 3.99, 0],
  ["bananas", "superstore", 0.59, 1],
  ["bananas", "walmart", 0.62, 0],
  ["bananas", "nofrills", 0.67, 0],
  ["bananas", "freshco", 0.69, 0],
  ["bananas", "loblaws", 0.77, 0],
  ["bananas", "sobeys", 0.79, 0],
  ["broccoli", "basics", 1.88, 0],
  ["broccoli", "nofrills", 1.99, 1],
  ["broccoli", "walmart", 1.97, 0],
  ["broccoli", "superstore", 2.0, 0],
  ["broccoli", "freshco", 2.22, 0],
  ["broccoli", "loblaws", 2.49, 0],
  ["chicken", "walmart", 4.44, 1],
  ["chicken", "basics", 4.44, 0],
  ["chicken", "nofrills", 4.77, 0],
  ["chicken", "superstore", 4.88, 0],
  ["chicken", "freshco", 4.99, 0],
  ["chicken", "loblaws", 5.99, 0],
  ["chicken", "metro", 6.49, 0],
  ["chicken", "sobeys", 6.99, 0],
  ["beef", "basics", 3.99, 1],
  ["beef", "walmart", 4.27, 0],
  ["beef", "nofrills", 4.44, 0],
  ["beef", "superstore", 4.49, 0],
  ["beef", "freshco", 4.77, 0],
  ["beef", "loblaws", 5.49, 0],
  ["beef", "metro", 5.99, 0],
  ["salmon", "superstore", 9.77, 0],
  ["salmon", "metro", 9.99, 1],
  ["salmon", "walmart", 10.47, 0],
  ["salmon", "freshco", 10.88, 0],
  ["salmon", "loblaws", 10.99, 0],
  ["salmon", "sobeys", 11.99, 0],
  ["bacon", "basics", 4.88, 0],
  ["bacon", "nofrills", 4.99, 1],
  ["bacon", "walmart", 5.27, 0],
  ["bacon", "freshco", 5.49, 0],
  ["bacon", "loblaws", 5.99, 0],
  ["bacon", "sobeys", 6.49, 0],
  ["milk", "basics", 4.88, 0],
  ["milk", "walmart", 4.97, 1],
  ["milk", "nofrills", 5.27, 0],
  ["milk", "superstore", 5.44, 0],
  ["milk", "freshco", 5.49, 0],
  ["milk", "loblaws", 5.99, 0],
  ["milk", "metro", 6.29, 0],
  ["milk", "sobeys", 6.49, 0],
  ["eggs", "basics", 3.33, 1],
  ["eggs", "walmart", 3.44, 0],
  ["eggs", "nofrills", 3.69, 0],
  ["eggs", "superstore", 3.77, 0],
  ["eggs", "freshco", 3.99, 0],
  ["eggs", "loblaws", 4.29, 0],
  ["eggs", "metro", 4.49, 0],
  ["eggs", "sobeys", 4.79, 0],
  ["yogurt", "nofrills", 3.88, 0],
  ["yogurt", "loblaws", 3.99, 1],
  ["yogurt", "freshco", 4.29, 0],
  ["yogurt", "superstore", 4.44, 0],
  ["yogurt", "metro", 4.49, 0],
  ["yogurt", "sobeys", 4.77, 0],
  ["bread", "superstore", 2.77, 0],
  ["bread", "freshco", 2.88, 0],
  ["bread", "metro", 2.99, 1],
  ["bread", "basics", 2.99, 0],
  ["bread", "nofrills", 3.0, 0],
  ["bread", "loblaws", 3.29, 0],
  ["bread", "sobeys", 3.49, 0],
  ["pasta", "basics", 1.44, 0],
  ["pasta", "nofrills", 1.49, 1],
  ["pasta", "walmart", 1.67, 0],
  ["pasta", "superstore", 1.77, 0],
  ["pasta", "freshco", 1.88, 0],
  ["pasta", "loblaws", 1.99, 0],
  ["pasta", "metro", 2.29, 0],
  ["coffee", "basics", 9.88, 0],
  ["coffee", "walmart", 9.97, 1],
  ["coffee", "superstore", 10.99, 0],
  ["coffee", "nofrills", 11.49, 0],
  ["coffee", "freshco", 11.99, 0],
  ["coffee", "loblaws", 12.99, 0],
  ["coffee", "sobeys", 13.49, 0],
  ...EXTRA_SEED,
];

PRODUCTS.push(...EXTRA_PRODUCTS);

function limitFor(productId: string, price: number) {
  if (productId === "chicken" && price <= 4.5) return "Limit 4";
  if (productId === "strawberries" && price < 3.2) return "Limit 3";
  if (productId === "eggs" && price < 3.6) return "Limit 2";
  return undefined;
}

export const DEALS: Deal[] = SEED.map(([productId, storeId, price, featured]) => ({
  id: `${productId}-${storeId}`,
  productId,
  storeId,
  price,
  featured: featured === 1,
  limit: limitFor(productId, price),
}));

const productMap = new Map(PRODUCTS.map((p) => [p.id, p]));
const storeMap = new Map<string, Store>(STORES.map((s) => [s.id, s]));
const dealMap = new Map(DEALS.map((d) => [d.id, d]));

if (dealMap.size !== DEALS.length) {
  throw new Error("Duplicate deal ids");
}
for (const deal of DEALS) {
  if (!productMap.has(deal.productId) || !storeMap.has(deal.storeId)) {
    throw new Error(`Bad deal ${deal.id}`);
  }
}

export function productById(id: string) {
  return productMap.get(id);
}

export function storeById(id: string) {
  return storeMap.get(id);
}

export function dealById(id: string) {
  return dealMap.get(id);
}

export function houseBrand(storeId: string) {
  switch (storeId) {
    case "loblaws":
      return "President's Choice";
    case "superstore":
    case "nofrills":
      return "no name";
    case "metro":
    case "basics":
      return "Selection";
    case "sobeys":
    case "freshco":
      return "Compliments";
    case "walmart":
      return "Great Value";
    case "canadiantire":
      return "Mastercraft";
    case "homedepot":
    case "rona":
      return "HDX";
    case "costco":
      return "Kirkland";
    case "shoppers":
      return "Life";
    case "bestbuy":
      return "Insignia";
    case "longos":
      return "Longo's";
    case "fortinos":
      return "Fortinos";
    default:
      return "Store brand";
  }
}

export function branchOf(store: Store, placeId: string) {
  return store.branches[placeId] ?? store.branches.mississauga ?? "Near you";
}

const STAPLES = new Set<Category>(["Produce", "Meat", "Dairy", "Bakery", "Pantry"]);

export function dealBlob(deal: Deal) {
  const product = productById(deal.productId);
  const store = storeById(deal.storeId);
  if (!product || !store) return "";
  return `${product.name} ${product.keywords ?? ""} ${product.category} ${product.size} ${store.name} ${houseBrand(deal.storeId)}`.toLowerCase();
}

export function queryMatches(blob: string, query: string) {
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!tokens.length) return true;
  return tokens.every((token) => blob.includes(token));
}

export function dealsForStore(storeId: string) {
  return DEALS.filter((d) => d.storeId === storeId);
}

export function dealsForProduct(productId: string) {
  return DEALS.filter((d) => d.productId === productId);
}

export function cheapestDeal(productId: string) {
  const rows = dealsForProduct(productId);
  if (!rows.length) return undefined;
  return [...rows].sort((a, b) => a.price - b.price || a.id.localeCompare(b.id))[0];
}

export function isLowest(deal: Deal) {
  const best = cheapestDeal(deal.productId);
  return Boolean(best && best.price === deal.price);
}

export function featuredDeals() {
  const seen = new Set<string>();
  const sorted = DEALS.filter((d) => d.featured).sort((a, b) => {
    const pa = productById(a.productId);
    const pb = productById(b.productId);
    const sa = pa ? pctOff(a.price, pa.regular) : 0;
    const sb = pb ? pctOff(b.price, pb.regular) : 0;
    return sb - sa;
  });
  const out: Deal[] = [];
  for (const deal of sorted) {
    if (seen.has(deal.productId)) continue;
    seen.add(deal.productId);
    out.push(deal);
    if (out.length === 8) break;
  }
  return out;
}

export function cherryPick() {
  return PRODUCTS.filter((product) => STAPLES.has(product.category))
    .map((product) => cheapestDeal(product.id))
    .filter((deal): deal is Deal => Boolean(deal));
}

export function cherryPickSavings() {
  return cherryPick().reduce((sum, deal) => {
    const product = productById(deal.productId);
    if (!product) return sum;
    return sum + (product.regular - deal.price);
  }, 0);
}

export function priceVerdict(deal: Deal) {
  const product = productById(deal.productId);
  const best = cheapestDeal(deal.productId);
  if (!product || !best) return "";
  const pct = pctOff(deal.price, product.regular);
  if (deal.price === best.price && pct >= 40) {
    return `Lowest this week, and ${pct}% off regular.`;
  }
  if (deal.price === best.price) return "Lowest price on these flyers.";
  const store = storeById(best.storeId);
  const gap = deal.price - best.price;
  return `$${gap.toFixed(2)} more than ${store?.name ?? "the cheapest store"}.`;
}
