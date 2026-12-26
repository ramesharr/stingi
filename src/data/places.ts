export const PLACES = [
  { id: "vancouver", name: "Vancouver", postal: "V6B2W9", prefix: "V6", lat: 49.282, lng: -123.121 },
  { id: "victoria", name: "Victoria", postal: "V8W1P6", prefix: "V8W", lat: 48.428, lng: -123.365 },
  { id: "kelowna", name: "Kelowna", postal: "V1Y6N2", prefix: "V1Y", lat: 49.888, lng: -119.496 },
  { id: "calgary", name: "Calgary", postal: "T2P2M5", prefix: "T2P", lat: 51.045, lng: -114.063 },
  { id: "edmonton", name: "Edmonton", postal: "T5J0N3", prefix: "T5J", lat: 53.546, lng: -113.494 },
  { id: "saskatoon", name: "Saskatoon", postal: "S7K1J9", prefix: "S7K", lat: 52.133, lng: -106.67 },
  { id: "regina", name: "Regina", postal: "S4P2Z8", prefix: "S4P", lat: 50.445, lng: -104.618 },
  { id: "winnipeg", name: "Winnipeg", postal: "R3C1A5", prefix: "R3C", lat: 49.895, lng: -97.138 },
  { id: "thunderbay", name: "Thunder Bay", postal: "P7B5E1", prefix: "P7B", lat: 48.38, lng: -89.247 },
  { id: "windsor", name: "Windsor", postal: "N9A6J3", prefix: "N9A", lat: 42.317, lng: -83.035 },
  { id: "london", name: "London", postal: "N6A5P6", prefix: "N6A", lat: 42.984, lng: -81.245 },
  { id: "hamilton", name: "Hamilton", postal: "L8P1A1", prefix: "L8P", lat: 43.256, lng: -79.871 },
  { id: "mississauga", name: "Mississauga", postal: "L5B2C9", prefix: "L5", lat: 43.589, lng: -79.644 },
  { id: "brampton", name: "Brampton", postal: "L6Y5N2", prefix: "L6Y", lat: 43.731, lng: -79.762 },
  { id: "oakville", name: "Oakville", postal: "L6H3H3", prefix: "L6H", lat: 43.467, lng: -79.688 },
  { id: "toronto", name: "Toronto", postal: "M5V2T6", prefix: "M5", lat: 43.653, lng: -79.383 },
  { id: "ottawa", name: "Ottawa", postal: "K1P1J1", prefix: "K1P", lat: 45.421, lng: -75.697 },
  { id: "montreal", name: "Montreal", postal: "H3B4W8", prefix: "H3B", lat: 45.501, lng: -73.567 },
  { id: "quebec", name: "Quebec City", postal: "G1R4P5", prefix: "G1R", lat: 46.813, lng: -71.208 },
  { id: "halifax", name: "Halifax", postal: "B3J3K5", prefix: "B3J", lat: 44.648, lng: -63.575 },
  { id: "moncton", name: "Moncton", postal: "E1C1E8", prefix: "E1C", lat: 46.087, lng: -64.778 },
  { id: "charlottetown", name: "Charlottetown", postal: "C1A4P3", prefix: "C1A", lat: 46.238, lng: -63.131 },
  { id: "stjohns", name: "St. John's", postal: "A1C5S2", prefix: "A1C", lat: 47.561, lng: -52.712 },
  { id: "whitehorse", name: "Whitehorse", postal: "Y1A2C6", prefix: "Y1A", lat: 60.721, lng: -135.057 },
  { id: "yellowknife", name: "Yellowknife", postal: "X1A2N1", prefix: "X1A", lat: 62.454, lng: -114.372 },
] as const;

export type PlaceId = (typeof PLACES)[number]["id"];

const REGIONS: Record<string, string> = {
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
  Y: "Yukon",
};

const TIME_ZONES: Record<string, string> = {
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
  Y: "America/Whitehorse",
};

export function placeById(id: string) {
  return PLACES.find((place) => place.id === id) ?? PLACES.find((place) => place.id === "mississauga") ?? PLACES[0];
}

export function nearestPlace(lat: number, lng: number) {
  let best: (typeof PLACES)[number] = PLACES[0];
  let bestDistance = Infinity;
  for (const place of PLACES) {
    const distance = (place.lat - lat) ** 2 + (place.lng - lng) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = place;
    }
  }
  return best;
}

export function inServiceArea(lat: number, lng: number) {
  return lat >= 41.6 && lat <= 83.3 && lng >= -141.1 && lng <= -52.5;
}

export function normalizePostal(raw: string) {
  const code = raw.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]\d[A-Z]\d[A-Z]\d$/.test(code)) return null;
  return code;
}

export function formatPostal(code: string) {
  const clean = code.replace(/\s+/g, "").toUpperCase();
  if (clean.length !== 6) return clean;
  return `${clean.slice(0, 3)} ${clean.slice(3)}`;
}

export function timeZoneForPostal(postal: string) {
  const letter = postal.replace(/\s+/g, "").toUpperCase()[0] ?? "";
  return TIME_ZONES[letter] ?? "America/Toronto";
}

export function regionName(postal: string) {
  const letter = postal.replace(/\s+/g, "").toUpperCase()[0] ?? "";
  return REGIONS[letter] ?? "Canada";
}

export function placeFromPostal(raw: string) {
  const code = raw.replace(/\s+/g, "").toUpperCase();
  if (code.length < 3) return null;
  let best: (typeof PLACES)[number] | null = null;
  for (const place of PLACES) {
    if (!code.startsWith(place.prefix)) continue;
    if (!best || place.prefix.length > best.prefix.length) best = place;
  }
  return best;
}

export function labelForPostal(postal: string) {
  return placeFromPostal(postal)?.name ?? regionName(postal);
}
