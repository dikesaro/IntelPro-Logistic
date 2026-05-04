import { getLocationIqAccessToken } from "@/lib/map/locationiq";

type ReverseResult = { displayName: string; raw: unknown };

export async function reverseGeocode(lat: number, lng: number): Promise<ReverseResult | null> {
  const key = getLocationIqAccessToken();
  if (!key) return null;
  const url = new URL("https://us1.locationiq.com/v1/reverse.php");
  url.searchParams.set("key", key);
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));
  url.searchParams.set("format", "json");
  const res = await fetch(url.toString());
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`LocationIQ reverse ${res.status}: ${t.slice(0, 200)}`);
  }
  const data = (await res.json()) as { display_name?: string };
  const displayName = data.display_name || "Unknown place";
  return { displayName, raw: data };
}

/** Returns [lat,lng][] along driving route between ordered coordinates (LocationIQ OSRM). */
export async function fetchDrivingPolyline(coords: { lat: number; lng: number }[]): Promise<[number, number][]> {
  const key = getLocationIqAccessToken();
  if (!key || coords.length < 2) return [];
  const path = coords.map((c) => `${c.lng},${c.lat}`).join(";");
  const url = new URL(`https://us1.locationiq.com/v1/directions/driving/${encodeURIComponent(path)}`);
  url.searchParams.set("key", key);
  url.searchParams.set("overview", "full");
  url.searchParams.set("geometries", "geojson");
  const res = await fetch(url.toString());
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    throw new Error(`LocationIQ directions ${res.status}: ${t.slice(0, 200)}`);
  }
  const data = (await res.json()) as {
    routes?: Array<{ geometry?: { coordinates?: [number, number][] } }>;
  };
  const coordsOut = data.routes?.[0]?.geometry?.coordinates;
  if (!coordsOut?.length) return [];
  return coordsOut.map(([lng, lat]) => [lat, lng] as [number, number]);
}
