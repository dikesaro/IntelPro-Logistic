export function getLocationIqAccessToken(): string | undefined {
  const raw = import.meta.env.VITE_LOCATIONIQ_ACCESS_TOKEN as string | undefined;
  if (raw == null || String(raw).trim() === "") return undefined;
  return String(raw).trim();
}

export const LOCATIONIQ_TILE_ATTRIBUTION =
  '&copy; <a href="https://locationiq.com/?ref=maps" target="_blank" rel="noreferrer">LocationIQ</a> &middot; &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';
