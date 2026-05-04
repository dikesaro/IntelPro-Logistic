import { useEffect, useMemo } from "react";
import L from "leaflet";
import type { LatLngExpression } from "leaflet";
import { MapContainer, TileLayer, CircleMarker, Tooltip, Polyline, useMap } from "react-leaflet";
import { LOCATIONIQ_TILE_ATTRIBUTION } from "@/lib/map/locationiq";

export type FreightMapMarker = {
  id: string;
  lat: number;
  lng: number;
  label: string;
  color: string;
  radius?: number;
};

export type FreightMapPolyline = {
  id: string;
  positions: [number, number][];
  color: string;
  weight?: number;
};

function FitBounds({ points }: { points: LatLngExpression[] }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    const bounds = L.latLngBounds(points);
    if (!bounds.isValid()) return;
    map.fitBounds(bounds, { padding: [28, 28], maxZoom: 14 });
  }, [map, points]);
  return null;
}

type LocationIQMapProps = {
  accessToken: string | undefined;
  center: [number, number];
  zoom: number;
  heightPx: number;
  markers?: FreightMapMarker[];
  polylines?: FreightMapPolyline[];
  userMarker?: { lat: number; lng: number; label?: string } | null;
  scrollWheelZoom?: boolean;
  className?: string;
  /** Fit map bounds to markers, polylines, and user when data exists. */
  autoFit?: boolean;
};

export function LocationIQMap({
  accessToken,
  center,
  zoom,
  heightPx,
  markers = [],
  polylines = [],
  userMarker = null,
  scrollWheelZoom = false,
  className = "",
  autoFit = true,
}: LocationIQMapProps) {
  /** Exclude live user marker so GPS updates do not constantly reset the map zoom. */
  const fitPoints = useMemo(() => {
    const pts: LatLngExpression[] = [];
    for (const m of markers) pts.push([m.lat, m.lng]);
    for (const pl of polylines) for (const p of pl.positions) pts.push(p);
    return pts;
  }, [markers, polylines]);

  const shouldFit = autoFit && fitPoints.length > 0;

  if (!accessToken) {
    return (
      <div
        className={`flex items-center justify-center rounded-lg border border-dashed border-border bg-muted/30 p-4 text-center ${className}`}
        style={{ minHeight: heightPx }}
      >
        <p className="max-w-md text-sm text-muted-foreground">
          Set{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">VITE_LOCATIONIQ_ACCESS_TOKEN</code> in{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">.env</code> and restart the dev server to load
          LocationIQ map tiles (see LocationIQ dashboard for your public access token).
        </p>
      </div>
    );
  }

  const tileUrl = `https://{s}-tiles.locationiq.com/v3/streets/r/{z}/{x}/{y}.png?key=${encodeURIComponent(accessToken)}`;

  return (
    <div
      className={`overflow-hidden rounded-lg border border-border/50 [&_.leaflet-container]:font-sans ${className}`}
      style={{ height: heightPx }}
    >
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={scrollWheelZoom}
        style={{ height: heightPx, width: "100%" }}
        className="z-0"
      >
        <TileLayer attribution={LOCATIONIQ_TILE_ATTRIBUTION} url={tileUrl} maxZoom={19} subdomains={["a", "b", "c"]} />
        {shouldFit ? <FitBounds points={fitPoints} /> : null}
        {polylines.map((pl) => (
          <Polyline
            key={pl.id}
            positions={pl.positions}
            pathOptions={{
              color: pl.color,
              weight: pl.weight ?? 4,
              opacity: 0.85,
            }}
          />
        ))}
        {markers.map((m) => (
          <CircleMarker
            key={m.id}
            center={[m.lat, m.lng]}
            radius={m.radius ?? 8}
            pathOptions={{
              color: m.color,
              fillColor: m.color,
              fillOpacity: 0.55,
              weight: 2,
            }}
          >
            <Tooltip direction="top" offset={[0, -6]} opacity={1}>
              <span className="text-xs font-medium">{m.label}</span>
            </Tooltip>
          </CircleMarker>
        ))}
        {userMarker ? (
          <CircleMarker
            key="pwa-user"
            center={[userMarker.lat, userMarker.lng]}
            radius={11}
            pathOptions={{
              color: "#1d4ed8",
              fillColor: "#3b82f6",
              fillOpacity: 0.75,
              weight: 3,
            }}
          >
            <Tooltip direction="top" offset={[0, -8]} opacity={1}>
              <span className="text-xs font-medium">{userMarker.label ?? "You (PWA GPS)"}</span>
            </Tooltip>
          </CircleMarker>
        ) : null}
      </MapContainer>
    </div>
  );
}
