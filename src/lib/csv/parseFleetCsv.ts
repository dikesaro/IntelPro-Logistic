import Papa from "papaparse";

export type FleetPoint = {
  id: string;
  label: string;
  lat: number;
  lng: number;
  routeId: string;
  order: number;
  riskScore: number;
};

function normKey(k: string): string {
  return k.trim().toLowerCase().replace(/\s+/g, "_");
}

function pick(row: Record<string, string>, keys: string[]): string | undefined {
  const map = new Map<string, string>();
  for (const key of Object.keys(row)) {
    map.set(normKey(key), row[key]);
  }
  for (const k of keys) {
    const v = map.get(normKey(k));
    if (v != null && String(v).trim() !== "") return String(v).trim();
  }
  return undefined;
}

function num(v: string | undefined, fallback: number): number {
  if (v == null) return fallback;
  const n = Number(String(v).replace(/,/g, ""));
  return Number.isFinite(n) ? n : fallback;
}

export type ParseFleetCsvResult = { points: FleetPoint[]; errors: string[] };

export function parseFleetCsv(text: string): ParseFleetCsvResult {
  const errors: string[] = [];
  const parsed = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });
  if (parsed.errors.length) {
    for (const e of parsed.errors) errors.push(e.message || "CSV parse error");
  }
  const rows = parsed.data.filter((r) => Object.values(r).some((v) => String(v ?? "").trim() !== ""));
  const points: FleetPoint[] = [];
  rows.forEach((row, idx) => {
    const strRow: Record<string, string> = {};
    for (const [k, v] of Object.entries(row)) {
      strRow[k] = v == null ? "" : String(v);
    }
    const latRaw = pick(strRow, ["lat", "latitude", "y"]);
    const lngRaw = pick(strRow, ["lng", "lon", "long", "longitude", "x"]);
    const lat = num(latRaw, NaN);
    const lng = num(lngRaw, NaN);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      errors.push(`Row ${idx + 2}: missing or invalid lat/lng`);
      return;
    }
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      errors.push(`Row ${idx + 2}: lat/lng out of range`);
      return;
    }
    const id = pick(strRow, ["id", "vehicle_id", "asset_id", "shipment_id"]) || `row-${idx}`;
    const label = pick(strRow, ["label", "name", "description", "location"]) || id;
    const routeId = pick(strRow, ["route_id", "route", "corridor"]) || "default";
    const order = num(pick(strRow, ["order", "seq", "sequence", "stop_order"]), idx);
    const riskScore = num(pick(strRow, ["risk", "risk_score", "hazard"]), 45);
    points.push({
      id: String(id),
      label: String(label),
      lat,
      lng,
      routeId: String(routeId),
      order,
      riskScore: Math.min(100, Math.max(0, riskScore)),
    });
  });
  return { points, errors };
}
