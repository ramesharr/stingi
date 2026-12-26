export type UnitBasis = "lb" | "kg" | "100g" | "l" | "each" | "";

export type UnitRead = { basis: UnitBasis; label: string };

type Priced = { price: number | null; pre?: string; post?: string; name: string };

function fromText(blob: string): UnitRead {
  if (/100\s*g/.test(blob)) return { basis: "100g", label: "100g" };
  if (/\blbs?\b/.test(blob)) return { basis: "lb", label: "lb" };
  if (/\bkg\b/.test(blob)) return { basis: "kg", label: "kg" };
  if (/\b(litre|liter)\b/.test(blob) || /\/\s*l\b/.test(blob) || /\bper\s+l\b/.test(blob)) {
    return { basis: "l", label: "L" };
  }
  if (/\b(each|ea)\b/.test(blob)) return { basis: "each", label: "each" };
  return { basis: "", label: "" };
}

export function unitRead(deal: Priced): UnitRead {
  const printed = fromText(`${deal.pre ?? ""} ${deal.post ?? ""}`.toLowerCase());
  if (printed.basis) return printed;
  const name = deal.name.toLowerCase();
  if (/\/\s*100\s*g|per\s*100\s*g/.test(name)) return { basis: "100g", label: "100g" };
  if (/\/\s*lbs?\b|per\s+lbs?\b/.test(name)) return { basis: "lb", label: "lb" };
  if (/\/\s*kg\b|per\s+kg\b/.test(name)) return { basis: "kg", label: "kg" };
  if (/\/\s*l\b|per\s+(?:litre|liter)\b/.test(name)) return { basis: "l", label: "L" };
  return { basis: "", label: "" };
}

export function perPound(price: number, basis: UnitBasis): number | null {
  if (basis === "lb") return price;
  if (basis === "kg") return price / 2.20462;
  if (basis === "100g") return price * 4.53592;
  return null;
}

export function priceLabel(price: number | null, unit: UnitRead) {
  if (price == null) return "—";
  const amount = `$${price.toFixed(2)}`;
  return unit.label ? `${amount}/${unit.label}` : amount;
}

export function compareKey(deal: Priced) {
  if (deal.price == null) return 1e12;
  const unit = unitRead(deal);
  const weight = perPound(deal.price, unit.basis);
  if (weight != null) return weight;
  if (unit.basis === "l") return 1e6 + deal.price;
  return 2e6 + deal.price;
}

export function sameMeasure(a: Priced, b: Priced) {
  const left = unitRead(a).basis;
  const right = unitRead(b).basis;
  const weight = (basis: UnitBasis) => basis === "lb" || basis === "kg" || basis === "100g";
  if (weight(left) && weight(right)) return true;
  return left === right;
}

export function sortByUnit<T extends Priced>(rows: T[]) {
  return [...rows].sort((a, b) => compareKey(a) - compareKey(b) || a.name.localeCompare(b.name));
}
